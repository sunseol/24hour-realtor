# 관리자·사진 배포 연결 대기 항목

개발 환경의 Keystatic은 로컬 파일 저장이다. 운영/미리보기 관리자 화면을 열려면 [Keystatic GitHub 모드 공식 가이드](https://keystatic.com/docs/github-mode)에 따라 저장소 접근권이 있는 GitHub App을 생성·설치하고 `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET`, `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`를 배포 환경에 설정해야 한다. 마지막 환경 변수가 없으면 배포 관리자 경로는 503이다. 저장소 쓰기 권한을 가진 GitHub 계정으로 로그인하며, 새 매물이 방문자 페이지에 보이는 시점은 GitHub 저장 후 재배포가 완료된 뒤다.

**내림과 사진 URL:** 매물 사진은 `content/listing-photos/`에 저장되고 `/media/listings/<파일명>` 동적 경로가 매 요청마다 최신 GitHub 매물 상태와 사진 원본을 확인한다. 사진을 교체해 URL이 같아도 새 요청은 최신 사진을 받는다. `BROKER_MEDIA_GITHUB_TOKEN`을 배포 환경에 추가해야 한다. [GitHub Contents API](https://docs.github.com/en/rest/repos/contents?apiVersion=2022-11-28#get-repository-content)용 해당 저장소 **Contents: read** 권한만 있는 토큰을 사용하고, 코드는 유출하지 않는다. 토큰이 없거나 GitHub 조회가 실패하면 사진 및 실매물 PDF는 공개하지 않는다. 미리보기 브랜치가 `VERCEL_GIT_COMMIT_REF`와 다르면 `BROKER_CONTENT_BRANCH`로 현재 CMS가 저장하는 브랜치를 지정해야 한다. 사진/매물 본문은 저장 후 재배포 이전에 잠시 서로 다를 수 있지만, 새 사진 요청은 최신 상태가 `hidden`이면 더 이상 원본을 전달하지 않는다.

**중요한 한계:** 저장소가 공개인 한 GitHub 원본 저장소 및 Git 이력에서 이미지 파일을 직접 내려받을 수 있다. 기존 브라우저·CDN 캐시나 과거 배포 주소를 이미 보유한 사람의 복사본은 소급 삭제할 수 없다. 현재 미리보기에는 실물 사진이 없으며, 실제 사진을 올리기 전에 **저장소 비공개 전환 또는 외부 비공개 저장소**를 결정해야 완전한 비공개/회수가 가능하다. 기존 `public/images/`와 `public/img/` 스톡 경로는 현 배포에서 410으로 차단한다. 이 조치는 외부 사본을 회수하지 않는다.

등록 전화번호, 주소, 공제증서, 중개사 실명, 사무소/중개사 실물 사진과 실제 매물이 제공되지 않았다. 그 전에는 등록정보와 지도 핀·전화 버튼·실매물을 공개하지 않는다. 홈 1탭 전화는 실제 번호를 받기 전까지 검증 불가다.
