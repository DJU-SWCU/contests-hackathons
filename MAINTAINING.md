# 행사·결과물 갱신 안내

## 행사 안내 갱신

`catalog.json`의 `events`에 행사 하나당 항목 하나를 둡니다. `id`는 연도를 포함한 고유값, `year`는 연도 숫자입니다. 최신 홍보 행사 ID를 `featuredEventId`로 지정합니다.

- `date`: 공개할 행사 일시
- `venue`: 확정 장소
- `applicationPeriod`: 접수 기간
- `applicationMethod`: 확정 접수 방법
- `noticeUrl`: 공식 공지의 HTTPS 주소. 공지가 없으면 `null`을 유지합니다.
- `applicationFile`: 빈 참가신청서 파일 경로. 작성본은 포스터에 안내된 사업단 이메일에서 접수합니다.
- `applicationEmail`, `posterFile`: 행사에서 공개한 신청 이메일과 포스터 파일 경로.
- `tracks`, `submissionNote`, `scheduleNote`: 확정 안내

미확인 필드는 `null`로 두면 화면에 ‘추후 안내’로 표시합니다. 접수 시작·종료 상태는 실제 공지에 맞춰 담당자가 갱신합니다. 새 연도 행사를 추가하면 연도 선택과 행사 목록에 표시됩니다. README의 연도별 표와 빈 신청서도 함께 갱신합니다.

## 공개 결과물 연결

### 학생이 등록한 저장소

- 학생은 [결과물 등록 양식](https://github.com/DJU-SWCU/contests-hackathons/issues/new?template=hackathon-project.yml)에서 팀명과 공개 저장소 주소, 선택 사항인 소개를 제출합니다. 원본은 이 저장소의 GitHub Issues에 보관됩니다.
- 페이지의 `registrations.js`가 공개 Issue 목록을 조회합니다. `catalog.json`의 행사별 `registrationIssuePrefix`로 시작하는 열린 Issue에서 팀명·GitHub 저장소 주소·프로젝트 소개를 읽습니다.
- 필수 값과 GitHub 저장소 주소 형식이 확인된 팀이 목록에 표시됩니다. 같은 행사·팀명으로 여러 번 제출한 경우 최근 수정한 등록을 표시합니다. 학생이 자기 Issue를 편집하면 다음 조회에 반영됩니다.
- 참가팀 정보의 추가·수정 반영은 페이지 새로고침 또는 **목록 새로고침**으로 확인합니다. GitHub 조회 실패 시에는 최근 이 브라우저에서 확인한 목록과 확인 시각을 표시합니다.
- 운영자가 중복·잘못된 등록을 목록에서 제외할 때는 해당 Issue를 닫습니다. 정상 등록의 Issue는 열린 상태로 유지합니다.
- 등록 양식은 `.github/ISSUE_TEMPLATE/hackathon-project.yml`입니다. 양식의 제목 접두어와 필드 이름을 변경하면 `catalog.json` 및 `registrations.js`의 대응 항목도 함께 수정합니다.
- 썸네일은 GitHub 저장소의 공개 Open Graph 미리보기입니다. 이미지를 불러올 수 없으면 팀명을 표시합니다. 참가자 개인 정보는 카드에 표시하지 않습니다.

### 담당자가 보완하는 공개 성과

1. [팀 제출 안내](SUBMISSION.md)에 따라 등록된 팀별 GitHub 저장소 링크를 확인합니다.
2. 팀 저장소의 계획서·코드·최종 보고서·발표·시연 링크를 확인합니다. 공개 범위와 링크의 열람 가능 여부를 확인하고, 가능하면 제출 시점의 커밋·태그 주소를 기록합니다.
3. `catalog.json`의 `projects` 배열에 행사별 작품을 하나씩 등록합니다. 기존 작품의 수정 사항은 같은 `id`에 반영합니다. 아래 예시는 입력 양식입니다.

```json
{
  "id": "행사ID-작품고유번호",
  "eventId": "2026-ai-oss-hackathon",
  "title": "작품명",
  "summary": "해결하는 문제와 주요 기능",
  "technologies": ["활용 기술"],
  "repositoryUrl": "https://github.com/공개저장소소유자/프로젝트저장소",
  "reportUrl": null,
  "presentationUrl": null,
  "demoUrl": null,
  "award": null
}
```

`eventId`는 실제 등록 행사와 일치해야 합니다. 링크가 없는 항목은 `null`로 두며 실제 수상이 확인된 경우에만 `award`를 채웁니다. 변경 후 연도·행사 선택과 검색, 링크 접속을 확인합니다.

공개 범위는 작품 정보와 공개 승인된 결과물 링크입니다. 참가자 성명·학번·학과·연락처·이메일·개인별 GitHub 프로필·개별 역할·작성된 신청서는 이곳에 기록하지 않습니다. 저장소·발표·시연 자료에도 불필요한 개인정보나 인증 정보가 포함되지 않았는지 확인합니다.

## 게시와 검토

1. 담당자가 행사 안내와 공개 범위를 확인합니다.
2. 변경한 자료를 Pull Request 등으로 검토합니다.
3. `main`에 반영하면 GitHub Pages가 갱신됩니다. 배포 원본은 `main`의 루트입니다.
4. 실제 공개 페이지에서 안내·링크·모바일 화면을 확인합니다.

공개 페이지는 참가신청서 내려받기·이메일 접수 안내와 팀 저장소 온라인 등록을 제공합니다. 학생의 등록 목록과 담당자가 정리한 `catalog.json`의 공개 작품을 함께 표시하며, 같은 행사·저장소가 겹치면 카탈로그의 소개·자료·시상 정보를 우선합니다.
