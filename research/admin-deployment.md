# 관리자·사진 배포 연결 대기 항목

개발 환경의 Keystatic은 로컬 파일 저장이다. 운영/미리보기 관리자 화면을 열려면 [Keystatic GitHub 모드 공식 가이드](https://keystatic.com/docs/github-mode)에 따라 저장소 접근권이 있는 GitHub App을 생성·설치하고 `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET`, `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`를 배포 환경에 설정해야 한다. 마지막 환경 변수가 없으면 배포 관리자 경로는 503이다. 저장소 쓰기 권한을 가진 GitHub 계정으로 로그인하며, 새 매물이 방문자 페이지에 보이는 시점은 GitHub 저장 후 재배포가 완료된 뒤다.

**내림과 사진 URL:** 매물 사진은 `content/listing-photos/`에 저장되고 `/media/listings/<파일명>` 동적 경로가 매 요청마다 최신 GitHub 매물 상태와 사진 원본을 확인한다. 사진을 교체해 URL이 같아도 새 요청은 최신 사진을 받는다. `BROKER_MEDIA_GITHUB_TOKEN`을 배포 환경에 추가해야 한다. [GitHub Contents API](https://docs.github.com/en/rest/repos/contents?apiVersion=2022-11-28#get-repository-content)용 해당 저장소 **Contents: read** 권한만 있는 토큰을 사용하고, 코드는 유출하지 않는다. 토큰이 없거나 GitHub 조회가 실패하면 사진 및 실매물 PDF는 공개하지 않는다. 미리보기 브랜치가 `VERCEL_GIT_COMMIT_REF`와 다르면 `BROKER_CONTENT_BRANCH`로 현재 CMS가 저장하는 브랜치를 지정해야 한다. 사진/매물 본문은 저장 후 재배포 이전에 잠시 서로 다를 수 있지만, 새 사진 요청은 최신 상태가 `hidden`이면 더 이상 원본을 전달하지 않는다.

**중요한 한계:** 저장소가 공개인 한 GitHub 원본 저장소 및 Git 이력에서 이미지 파일을 직접 내려받을 수 있다. 기존 브라우저·CDN 캐시나 과거 배포 주소를 이미 보유한 사람의 복사본은 소급 삭제할 수 없다. 현재 미리보기에는 실물 사진이 없으며, 실제 사진을 올리기 전에 **저장소 비공개 전환 또는 외부 비공개 저장소**를 결정해야 완전한 비공개/회수가 가능하다. 기존 `public/images/`와 `public/img/` 스톡 경로는 현 배포에서 410으로 차단한다. 이 조치는 외부 사본을 회수하지 않는다.

등록 전화번호, 주소, 공제증서, 중개사 실명, 사무소/중개사 실물 사진과 실제 매물이 제공되지 않았다. 그 전에는 등록정보와 지도 핀·전화 버튼·실매물을 공개하지 않는다. 홈 1탭 전화는 실제 번호를 받기 전까지 검증 불가다.

## 배포 전 미디어 호출량 제한 (2026-12-31)

사진·PDF 요청은 **GitHub API를 호출하기 전에** 모든 방문자·모든 배포가 공유하는 Upstash Redis 전역 한도(시간당 250건)를 확인한다. 요청당 GitHub 호출은 최대 4번이므로 이 코드 경로의 최대 소비는 시간당 약 1,000회다. 한도 초과 시 `429`와 `Retry-After`, Redis 연결 실패·제한 검사 시간초과 시 `503`을 반환하며 GitHub에는 접근하지 않는다. 개발 환경에서는 Redis 없이 로컬 사진을 확인할 수 있다. 이 제한은 사용자별 공정성을 보장하지 않는다. 한 공격자가 한도를 소모하면 일반 방문자도 사진·PDF를 못 볼 수 있고, 다른 앱/관리자의 GitHub API 사용량을 제한하지 않는다. **실제 운영 전** Vercel Firewall에서 `/media/listings/*`와 `/listing/*/pdf`에 방문자별 요청 제한도 설정하고, 방문자 경험·GitHub 사용량을 모니터링해야 한다. [Vercel WAF 사용법](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting). WAF 제한은 리전별 집계이므로 GitHub 전체 예산을 보장하는 대신 위 Redis 전역 제한을 유지한다.

운영 배포에 `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`을 Upstash Redis **동일 인스턴스**의 값으로 설정하고 프로덕션·미리보기에 동일 인스턴스를 연결한다. 두 값 중 하나라도 없으면 공개 가능한 사진·PDF는 `503`으로 닫힌다. [Upstash 제한 SDK](https://upstash.com/docs/redis/sdks/ratelimit-ts/gettingstarted). 값 자체는 저장소나 문서에 기록하지 않는다. 운영 전 실제 서비스에서 한도 초과/Redis 장애 시 GitHub 호출이 일어나지 않는지 확인한다.

**비공개 사진/상태의 남은 결정:** 현재 Keystatic은 매물 YAML과 사진을 `sunseol/24hour-realtor`에 직접 저장하고, 사무실·중개사 사진은 `public/office-images/`에 저장한다. 이 저장소는 공개이므로 Redis 제한만으로 원본 접근을 막지 못한다. GitHub 저장 방식을 계속 쓸 경우 저장소 자체를 비공개로 전환하고 배포·GitHub App 권한을 재검증해야 한다. 공개 저장소를 유지한다면 비공개 콘텐츠 저장소와 Keystatic 저장 경로·배포 연결을 별도로 재설계해야 한다. 다른 비공개 오브젝트 저장소만 추가하면서 현 CMS의 공개 Git 저장을 유지해서는 안 된다. 공개 저장소에 이미 올라간 파일은 비공개화 이후에도 외부 복제본/캐시를 회수할 수 없다. 사용자의 명시적인 비공개화 결정과 실제 자료가 준비되기 전에는 실사진 업로드/고객용 사이트 활성화를 하지 않는다.
