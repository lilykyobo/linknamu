"""
Daily Economic Report — KakaoTalk sender
REPORT_MODE=us  → 오전 7시 KST (미국 증시 + 주요 종목)
REPORT_MODE=kr  → 오후 4시 KST (한국 증시 + 주요 종목)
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
KAKAO_FRIEND_UUID = os.environ.get("KAKAO_FRIEND_UUID", "")
REPORT_MODE = os.environ.get("REPORT_MODE", "us")  # "us" | "kr"

US_TICKERS = {
    "S&P 500":  "^GSPC",
    "NASDAQ":   "^IXIC",
    "DOW":      "^DJI",
    "미10Y금리": "^TNX",
    "USD/KRW":  "USDKRW=X",
    "BTC":      "BTC-USD",
    "Tesla":    "TSLA",
    "Nvidia":   "NVDA",
}

KR_TICKERS = {
    "KOSPI":     "^KS11",
    "KOSDAQ":    "^KQ11",
    "USD/KRW":   "USDKRW=X",
    "BTC":       "BTC-USD",
    "삼성전자":  "005930.KS",
    "SK하이닉스": "000660.KS",
    "현대차":    "005380.KS",
}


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
    new_refresh = data.get("refresh_token", KAKAO_REFRESH_TOKEN)
    return data["access_token"], new_refresh


# ─── Market data ─────────────────────────────────────────────────────────────

def fetch(tickers: dict) -> dict:
    results = {}
    for name, symbol in tickers.items():
        try:
            hist = yf.Ticker(symbol).history(period="5d")
            hist = hist.dropna(subset=["Close"])
            if len(hist) >= 2:
                cur  = float(hist["Close"].iloc[-1])
                prev = float(hist["Close"].iloc[-2])
                chg  = cur - prev
                results[name] = {"price": cur, "change_pct": chg / prev * 100}
            else:
                results[name] = None
        except Exception as e:
            print(f"[warn] {name}: {e}", file=sys.stderr)
            results[name] = None
    return results


# ─── Formatting ──────────────────────────────────────────────────────────────

def _a(pct: float) -> str:
    return "▲" if pct > 0 else ("▼" if pct < 0 else "━")

def _r(name: str, d, fmt="{:,.2f}") -> str:
    if d is None:
        return f"{name}: 정보없음"
    return f"{name}: {fmt.format(d['price'])} {_a(d['change_pct'])}{abs(d['change_pct']):.2f}%"

def build_us_message(data: dict) -> str:
    kst = pytz.timezone("Asia/Seoul")
    now = datetime.now(kst)
    days = ["월","화","수","목","금","토","일"]
    lines = [
        f"📊 {now.strftime('%m.%d')}({days[now.weekday()]}) 미국 · 오전7시",
        "",
        "🇺🇸 증시 (전일 종가)",
        _r("S&P 500", data.get("S&P 500"), "{:,.0f}"),
        _r("NASDAQ",  data.get("NASDAQ"),  "{:,.0f}"),
        _r("DOW",     data.get("DOW"),     "{:,.0f}"),
        "",
        _r("미10Y금리", data.get("미10Y금리"), "{:.3f}%"),
        _r("달러",   data.get("USD/KRW"),  "{:,.0f}원"),
        "",
        "₿ · 주요 종목",
        _r("BTC",    data.get("BTC"),    "${:,.0f}"),
        _r("Tesla",  data.get("Tesla"),  "${:,.2f}"),
        _r("Nvidia", data.get("Nvidia"), "${:,.2f}"),
    ]
    return "\n".join(lines)

def build_kr_message(data: dict) -> str:
    kst = pytz.timezone("Asia/Seoul")
    now = datetime.now(kst)
    days = ["월","화","수","목","금","토","일"]
    lines = [
        f"📊 {now.strftime('%m.%d')}({days[now.weekday()]}) 한국 · 오후4시",
        "",
        "🇰🇷 증시 (당일 종가)",
        _r("KOSPI",  data.get("KOSPI"),  "{:,.2f}"),
        _r("KOSDAQ", data.get("KOSDAQ"), "{:,.2f}"),
        _r("달러",   data.get("USD/KRW"), "{:,.0f}원"),
        "",
        "₿ · 주요 종목",
        _r("BTC",      data.get("BTC"),       "${:,.0f}"),
        _r("삼성전자",  data.get("삼성전자"),  "{:,.0f}원"),
        _r("SK하이닉스", data.get("SK하이닉스"), "{:,.0f}원"),
        _r("현대차",   data.get("현대차"),    "{:,.0f}원"),
    ]
    return "\n".join(lines)


# ─── Kakao send ───────────────────────────────────────────────────────────────

def _template(text: str) -> str:
    return json.dumps({
        "object_type": "text",
        "text": text,
        "link": {"web_url": "https://finance.yahoo.com",
                 "mobile_web_url": "https://finance.yahoo.com"},
        "button_title": "더 보기",
    }, ensure_ascii=False)

def send_to_me(token: str, text: str) -> dict:
    res = requests.post(
        "https://kapi.kakao.com/v2/api/talk/memo/default/send",
        headers={"Authorization": f"Bearer {token}"},
        data={"template_object": _template(text)},
    )
    return res.json()

def send_to_friend(token: str, uuid: str, text: str) -> dict:
    res = requests.post(
        "https://kapi.kakao.com/v1/api/talk/friends/message/default/send",
        headers={"Authorization": f"Bearer {token}"},
        data={
            "receiver_uuids": json.dumps([uuid]),
            "template_object": _template(text),
        },
    )
    return res.json()


# ─── Main ─────────────────────────────────────────────────────────────────────

def main():
    print(f"모드: {REPORT_MODE.upper()} | 토큰 갱신 중...")
    access_token, new_refresh = refresh_access_token()

    if new_refresh != KAKAO_REFRESH_TOKEN:
        print("새 refresh_token 발급됨 — 자동 갱신 중...")
        # GitHub Actions
        gh_output = os.environ.get("GITHUB_OUTPUT")
        if gh_output:
            with open(gh_output, "a") as f:
                f.write(f"new_refresh_token={new_refresh}\n")
        # 로컬 credentials.ps1 자동 갱신
        creds_file = os.environ.get("CREDENTIALS_FILE")
        if creds_file and os.path.exists(creds_file):
            with open(creds_file, "r", encoding="utf-8") as f:
                content = f.read()
            content = content.replace(KAKAO_REFRESH_TOKEN, new_refresh)
            with open(creds_file, "w", encoding="utf-8") as f:
                f.write(content)
            print(f"credentials.ps1 갱신 완료")

    tickers = US_TICKERS if REPORT_MODE == "us" else KR_TICKERS
    print("시장 데이터 수집 중...")
    data = fetch(tickers)

    message = build_us_message(data) if REPORT_MODE == "us" else build_kr_message(data)
    print("\n" + message + "\n")

    r1 = send_to_me(access_token, message)
    print(f"나에게 보내기: {r1}")

    if KAKAO_FRIEND_UUID:
        r2 = send_to_friend(access_token, KAKAO_FRIEND_UUID, message)
        print(f"친구에게 보내기: {r2}")


if __name__ == "__main__":
    main()
