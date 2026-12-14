"""
친구 UUID 조회 헬퍼
친구가 같은 카카오 앱을 인증한 뒤 이 스크립트를 실행하면 UUID 목록을 출력합니다.

사용법:
  KAKAO_ACCESS_TOKEN=<본인 access token> python get_friend_uuid.py
"""

import os
import requests

access_token = os.environ.get("KAKAO_ACCESS_TOKEN")
if not access_token:
    raise SystemExit("KAKAO_ACCESS_TOKEN 환경변수를 설정하세요.")

res = requests.get(
    "https://kapi.kakao.com/v1/api/talk/friends",
    headers={"Authorization": f"Bearer {access_token}"},
)
data = res.json()

friends = data.get("elements", [])
if not friends:
    print("친구 목록이 비어 있습니다.")
    print("친구가 같은 앱에서 카카오 로그인을 완료했는지 확인하세요.")
else:
    print(f"총 {len(friends)}명:")
    for f in friends:
        print(f"  이름: {f.get('profile_nickname')} | UUID: {f.get('uuid')}")
    print("\n원하는 친구의 UUID를 복사해 GitHub Secret KAKAO_FRIEND_UUID 에 저장하세요.")
