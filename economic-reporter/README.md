# 📊 Daily Economic Report — KakaoTalk

매일 오전 8시(KST) 주요 경제 지표를 카카오톡으로 나에게 + 친구 1명에게 발송합니다.

## 발송 지표

| 카테고리 | 지표 |
|---------|-----|
| 미국 증시 | S&P 500, NASDAQ, 미 10년 국채 금리 |
| 한국 증시 | KOSPI, KOSDAQ |
| 환율·원자재 | USD/KRW, WTI 원유, 금 |

---

## 설정 방법 (최초 1회)

### 1단계 — 카카오 개발자 앱 만들기

1. [카카오 개발자 콘솔](https://developers.kakao.com) 접속 → **내 애플리케이션 → 애플리케이션 추가**
2. 앱 이름 임의 입력 (예: `경제리포트`) → 저장
3. **앱 키** 탭에서 `REST API 키` 복사 → GitHub Secret `KAKAO_REST_API_KEY` 에 저장

### 2단계 — 카카오 로그인 및 동의 항목 설정

1. 앱 → **카카오 로그인** 메뉴 → **활성화 ON**
2. **Redirect URI** 추가: `https://localhost` (임시값, 토큰 발급에만 사용)
3. **동의 항목** 메뉴에서 아래 항목 **선택 동의** 로 설정:
   - 카카오톡 메시지 전송 (`talk_message`)
   - 친구 목록 (`friends`) ← 친구에게도 보내는 경우 필요

### 3단계 — Refresh Token 발급

브라우저에서 아래 URL에 접속해 카카오 로그인:

```
https://kauth.kakao.com/oauth/authorize?client_id=<REST_API_KEY>&redirect_uri=https://localhost&response_type=code&scope=talk_message,friends
```

- 로그인 완료 후 주소창에 `https://localhost/?code=XXXX` 형태로 리디렉션됨
- `code=` 뒤의 값 복사

다음 명령으로 토큰 발급:

```bash
curl -X POST https://kauth.kakao.com/oauth/token \
  -d "grant_type=authorization_code" \
  -d "client_id=<REST_API_KEY>" \
  -d "redirect_uri=https://localhost" \
  -d "code=<발급받은_code>"
```

응답 JSON에서 `refresh_token` 값을 복사 → GitHub Secret `KAKAO_REFRESH_TOKEN` 에 저장

### 4단계 — 친구 UUID 조회

친구도 같은 앱에서 카카오 로그인을 완료한 뒤:

```bash
KAKAO_ACCESS_TOKEN=<access_token> python get_friend_uuid.py
```

출력된 UUID → GitHub Secret `KAKAO_FRIEND_UUID` 에 저장

> 친구가 앱을 인증하려면: 친구에게 위 3단계의 authorize URL을 공유하여 로그인하도록 요청하세요.

### 5단계 — GitHub Secrets 등록

| Secret 이름 | 값 |
|------------|---|
| `KAKAO_REST_API_KEY` | 카카오 앱 REST API 키 |
| `KAKAO_REFRESH_TOKEN` | 3단계에서 발급받은 refresh_token |
| `KAKAO_FRIEND_UUID` | 4단계에서 조회한 친구 UUID |
| `GH_PAT_SECRETS` | (선택) secrets:write 권한 PAT — refresh token 자동 갱신용 |

> **GH_PAT_SECRETS**: GitHub → Settings → Developer settings → Personal access tokens → Fine-grained → `Secrets (Read and Write)` 권한으로 생성

### 6단계 — 수동 테스트

GitHub → Actions → `📊 Daily Economic Report` → **Run workflow** 클릭

---

## 발송 시간 변경

[.github/workflows/economic-report.yml](../.github/workflows/economic-report.yml) 의 cron 값 수정:

```
오전 7시 KST = "0 22 * * 0-4"
오전 8시 KST = "0 23 * * 0-4"  ← 기본값
오전 9시 KST = "0 0 * * 1-5"
```

---

## Refresh Token 만료 주의

카카오 refresh_token 유효기간: **60일**
- `GH_PAT_SECRETS` 설정 시: 만료 30일 전부터 자동 갱신
- 미설정 시: 60일마다 3단계를 반복하여 수동 갱신
