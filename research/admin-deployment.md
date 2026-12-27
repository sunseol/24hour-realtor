# 관리자 배포 연결 대기 항목

현재 개발 환경에서는 Keystatic의 로컬 파일 저장을 사용한다. 운영/미리보기 배포에서 관리자 화면을 열려면 [Keystatic GitHub 모드 공식 가이드](https://keystatic.com/docs/github-mode)에 따라 저장소에 접근 가능한 GitHub App을 생성·설치하고 `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET`, `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`를 배포 환경에 설정해야 한다. `NEXT_PUBLIC_...SLUG`가 없으면 배포 관리자 화면은 503으로 닫힌다. 설정 후 빌드가 GitHub 모드로 동작하며 관리자는 저장소 쓰기 권한이 있는 GitHub 계정으로 접속한다. 방문자 사이트 변경은 GitHub 커밋 후 배포 완료 시 반영된다.

현재 등록 전화번호, 주소, 공제증서, 중개사 실명, 실물 사진과 실제 매물이 제공되지 않았다. 입력·확인 전에는 게시용 사무소 정보와 매물, 지도 핀, 전화 버튼을 내보내지 않는다. 홈의 1탭 전화 완료 조건도 그때까지 충족되지 않는다. 보안상 GitHub App 비밀값을 저장소에 넣지 말고 배포 환경 변수로만 설정한다.
