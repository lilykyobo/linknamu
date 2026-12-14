"""
Daily Economic Report — KakaoTalk sender
나에게 보내기 + 친구 1명에게 보내기
"""

import os
import json
import sys
import requests
import yfinance as yf
from datetime import datetime
import pytz

KAKAO_REST_API_KEY = os.environ["KAKAO_REST_API_KEY"]
KAKAO_CLIENT_SECRET = os.environ.get("KAKAO_CLIENT_SECRET", "")
KAKAO_REFRESH_TOKEN = os.environ["KAKAO_REFRESH_TOKEN"]
FRIEND_UUID = os.environ.get("KAKAO_FRIEND_UUID", "")


# ─── Token ───────────────────────────────────────────────────────────────────

def refresh_access_token() -> tuple[str, str]:
    payload = {
        "grant_type": "refresh_token",
        "client_id": KAKAO_REST_API_KEY,
        "refresh_token": KAKAO_REFRESH_TOKEN,
    }
    if KAKAO_CLIENT_SECRET:
        payload["client_secret"] = KAKAO_CLIENT_SECRET
    res = requests.post("https://kauth.kakao.com/oauth/token", data=payload)
    res.raise_for_status()
    data = res.json()
    access_token = data["access_token"]
    # 카카오는 만료 1달 전부터 새 refresh_token을 함께 발급
    new_refresh_token = data.get("refresh_token", KAKAO_REFRESH_TOKEN)
    return access_token, new_refresh_token


# ─── Market data ─────────────────────────────────────────────────────────────

TICKERS: dict[str, str] = {
    "S&P 500":    "^GSPC",
    "NASDAQ":     "^IXIC",
    "KOSPI":      "^KS11",
    "KOSDAQ":     "^KQ11",
    "USD/KRW":    "USDKRW=X",
    "WTI 원유":   "CL=F",
    "금 (Gold)":  "GC=F",
    "미 10Y 국채": "^TNX",
}


def fetch_market_data() -> dict:
    results = {}
    for name, symbol in TICKERS.items():
        try:
            hist = yf.Ticker(symbol).history(period="2d")
            if len(hist) >= 2:
                cur = float(hist["Close"].iloc[-1])
                prev = float(hist["Close"].iloc[-2])
                chg = cur - prev
                chg_pct = chg / prev * 100
                results[name] = {"price": cur, "change": chg, "change_pct": chg_pct}
            else:
                results[name] = None
        except Exception as e:
            print(f"[warn] {name} ({symbol}): {e}", file=sys.stderr)
            results[name] = None
    return results


# ─── Message formatting ───────────────────────────────────────────────────────

def _arrow(pct: float) -> str:
    return "▲" if pct > 0 else ("▼" if pct < 0 else "━")


def _fmt_pct(pct: float) -> str:
    sign = "+" if pct >= 0 else ""
    return f"{sign}{pct:.2f}%"


def _fmt_row(name: str, d: dict | None, price_fmt: str = "{:,.2f}") -> str:
    if d is None:
        return f"  {name}: 데이터 없음"
    arrow = _arrow(d["change_pct"])
    price = price_fmt.format(d["price"])
    return f"  {name}: {price} {arrow} {_fmt_pct(d['change_pct'])}"


def build_message(data: dict) -> str:
    kst = pytz.timezone("Asia/Seoul")
    now = datetime.now(kst)
    days_ko = ["월", "화", "수", "목", "금", "토", "일"]
    day = days_ko[now.weekday()]
    header = f"📊 {now.strftime('%Y.%m.%d')} ({day}) 경제 지표"

    us = "\n".join([
        "🇺🇸 미국 증시",
        _fmt_row("S&P 500", data.get("S&P 500")),
        _fmt_row("NASDAQ",  data.get("NASDAQ")),
        _fmt_row("미 10Y 국채", data.get("미 10Y 국채"), "{:.3f}%"),
    ])

    kr = "\n".join([
        "🇰🇷 한국 증시",
        _fmt_row("KOSPI",  data.get("KOSPI")),
        _fmt_row("KOSDAQ", data.get("KOSDAQ")),
    ])

    fx = "\n".join([
        "💱 환율 & 원자재",
        _fmt_row("USD/KRW", data.get("USD/KRW"), "{:,.1f}원"),
        _fmt_row("WTI 원유", data.get("WTI 원유"), "${:,.2f}"),
        _fmt_row("금 (Gold)", data.get("금 (Gold)"), "${:,.2f}"),
    ])

    return "\n\n".join([header, us, kr, fx])


# ─── Kakao send ───────────────────────────────────────────────────────────────

def _template(text: str) -> str:
    return json.dumps({
        "object_type": "text",
        "text": text[:200],  # 카카오 텍스트 최대 200자
        "link": {"web_url": "https://finance.yahoo.com",
                 "mobile_web_url": "https://finance.yahoo.com"},
        "button_title": "더 보기",
    }, ensure_ascii=False)


def send_to_me(access_token: str, text: str) -> dict:
    res = requests.post(
        "https://kapi.kakao.com/v2/api/talk/memo/default/send",
        headers={"Authorization": f"Bearer {access_token}"},
        data={"template_object": _template(text)},
    )
    return res.json()


def send_to_friend(access_token: str, friend_uuid: str, text: str) -> dict:
    res = requests.post(
        "https://kapi.kakao.com/v1/api/talk/friends/message/default/send",
        headers={"Authorization": f"Bearer {access_token}"},
        data={
            "receiver_uuids": json.dumps([friend_uuid]),
            "template_object": _template(text),
        },
    )
    return res.json()


# ─── Main ─────────────────────────────────────────────────────────────────────

def main():
    print("토큰 갱신 중...")
    access_token, new_refresh_token = refresh_access_token()

    # GitHub Actions에서 새 refresh token 감지용 output
    if new_refresh_token != KAKAO_REFRESH_TOKEN:
        print(f"::notice::새 refresh_token 발급됨 — GitHub Secret 갱신 필요")
        # GitHub Actions output으로 내보내기
        gh_output = os.environ.get("GITHUB_OUTPUT")
        if gh_output:
            with open(gh_output, "a") as f:
                f.write(f"new_refresh_token={new_refresh_token}\n")

    print("시장 데이터 수집 중...")
    data = fetch_market_data()
    message = build_message(data)
    print("\n" + message + "\n")

    print("나에게 보내기...")
    r1 = send_to_me(access_token, message)
    print(f"  → {r1}")

    if FRIEND_UUID:
        print("친구에게 보내기...")
        r2 = send_to_friend(access_token, FRIEND_UUID, message)
        print(f"  → {r2}")
    else:
        print("KAKAO_FRIEND_UUID 미설정 — 친구 발송 건너뜀")


if __name__ == "__main__":
    main()
