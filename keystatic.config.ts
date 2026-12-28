import { config, fields, collection, singleton } from "@keystatic/core";

export default config({
  locale: "ko-KR",
  storage: process.env.NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG
    ? { kind: "github", repo: "sunseol/24hour-realtor" }
    : { kind: "local" },
  ui: {
    brand: { name: "24부동산 관리자" },
    navigation: {
      콘텐츠: ["listings"],
      설정: ["site"],
    },
  },
  collections: {
    listings: collection({
      label: "매물",
      slugField: "id",
      path: "content/listings/*",
      format: { data: "yaml" },
      entryLayout: "form",
      schema: {
        id: fields.text({
          label: "매물 관리번호 (예: SE-014)",
          validation: { isRequired: true },
        }),
        name: fields.text({
          label: "매물 제목",
          validation: { isRequired: true },
        }),
        district: fields.text({ label: "동네 이름 (예: 광희동)" }),
        trade: fields.select({
          label: "거래 방식",
          options: [
            { label: "매매", value: "매매" },
            { label: "전세", value: "전세" },
            { label: "월세", value: "월세" },
          ],
          defaultValue: "매매",
        }),
        price: fields.text({
          label: "금액 (예: 매매 62억)",
          validation: { isRequired: true },
        }),
        area: fields.text({ label: "전용면적 (예: 84.9㎡)" }),
        floor: fields.text({ label: "층 / 형태" }),
        dir: fields.text({ label: "방위" }),
        moveIn: fields.text({ label: "입주" }),
        type: fields.select({
          label: "유형",
          options: [
            { label: "아파트", value: "아파트" },
            { label: "오피스텔", value: "오피스텔" },
            { label: "주택", value: "주택" },
            { label: "상가", value: "상가" },
          ],
          defaultValue: "아파트",
        }),
        status: fields.select({
          label: "상태",
          options: [
            { label: "거래가능", value: "live" },
            { label: "협의중", value: "talk" },
            { label: "거래완료", value: "done" },
            { label: "내림 (사이트에서 숨김)", value: "hidden" },
          ],
          defaultValue: "hidden",
        }),
        image: fields.image({
          label: "직접 촬영한 매물 사진 (없으면 비워두세요)",
          description: "JPG·PNG·WebP만 등록하세요. 저장소가 공개인 동안에는 실물 사진을 올리지 마세요.",
          directory: "content/listing-photos",
          publicPath: "/media/listings/",
        }),
        photoVerified: fields.checkbox({ label: "사진이 실제 이 매물의 사진임을 확인했습니다", defaultValue: false }),
        factsVerified: fields.checkbox({ label: "주소와 매물 정보를 서류와 대조했습니다", defaultValue: false }),
        address: fields.text({ label: "매물 소재지 (건축물대장 기준)" }),
        totalFloors: fields.text({ label: "건물 전체 층수" }),
        rooms: fields.text({ label: "방 수" }),
        bathrooms: fields.text({ label: "욕실 수" }),
        approvedAt: fields.text({ label: "사용승인일 (YYYY.MM.DD)" }),
        parkingSpaces: fields.text({ label: "주차대수 (건물 전체 또는 세대당 명시)" }),
        maintenanceFee: fields.text({ label: "관리비 및 포함 항목" }),
        directionBasis: fields.text({ label: "방향 기준 (예: 거실)" }),
      },
    }),
  },
  singletons: {
    site: singleton({
      label: "사이트 설정",
      path: "content/site",
      format: { data: "yaml" },
      schema: {
        officeName: fields.text({ label: "등록증에 적힌 사무소 명칭" }),
        agentName: fields.text({ label: "개업공인중개사 실명 (등록증 기준)" }),
        verified: fields.checkbox({ label: "등록증·전화·주소·공제·실물 사진 확인 완료 — 사이트에 표시", defaultValue: false }),
        officePhoto: fields.image({ label: "사무실 실물 사진", directory: "public/office-images", publicPath: "/office-images/" }),
        agentPhoto: fields.image({ label: "중개사 실물 프로필 사진", directory: "public/office-images", publicPath: "/office-images/" }),
        transit: fields.text({ label: "대중교통 안내 (확인한 경우만)" }),
        parking: fields.text({ label: "주차 안내 (확인한 경우만)" }),
        officeLat: fields.number({ label: "사무실 위도 (지도 표시용)", defaultValue: 0 }),
        officeLng: fields.number({ label: "사무실 경도 (지도 표시용)", defaultValue: 0 }),
        email: fields.text({
          label: "사무실 이메일",
          defaultValue: "",
        }),
        phone: fields.text({ label: "등록관청에 신고한 사무실 전화번호", defaultValue: "" }),
        hours: fields.text({
          label: "운영시간",
          defaultValue: "",
        }),
        address: fields.text({
          label: "사무실 주소 (등록증 기준)",
          defaultValue: "",
        }),
        license: fields.text({
          label: "중개사무소 등록번호",
          defaultValue: "",
        }),
        insurance: fields.text({
          label: "공제 가입 정보 (증빙 확인 후 입력)",
          defaultValue: "",
        }),
      },
    }),
  },
});
