# Unknown Company

제작자 **Unknown**(YouTube [@unknown8563](https://www.youtube.com/@unknown8563))의
데스크톱 프로그램 배포 허브. 정적 사이트, GitHub Pages 호스팅.

- 사이트: https://unknown8563.github.io
- 스택: HTML/CSS/Vanilla JS, 빌드 없음
- 다운로드: 각 프로그램 GitHub Releases 링크

## 구조

| 경로 | 내용 |
|---|---|
| `/` | 홈. 제목, 공개 프로그램 수·전체 다운로드 수, 최근 업데이트순 도구 목록 |
| `/<프로그램 id>/` | 프로그램 페이지. 공유 미리보기 정보만 담고, 본문은 `main.js`가 `programs.js`로 그립니다 |
| `/request/` | 의뢰 목록(GitHub Issues `request` 라벨) |
| `404.html` | 없는 주소 |
| `programs.js` | 프로그램 정보의 원본 |

새 프로그램은 `programs.js`에 항목을 넣고, 기존 프로그램 폴더의 `index.html`을 복사해 제목·설명·`data-program`·주소를 바꿉니다. `sitemap.xml`에도 주소를 더합니다. 다운로드 수와 날짜는 GitHub Releases API에서 읽습니다(체크섬 파일 제외, 15분 캐시).

## 프로그램 소개 규격

ONE LINK와 같은 순서로 프로그램의 용도, 기능, 실행 환경과 검증 상태를 안내합니다.

| 위치 | 작성 규칙 |
|---|---|
| 저장소 소개문 | `프로그램명 — 핵심 용도. Unknown / unknown8563. 배포 상태.` |
| 홈페이지 목록 | 이름 → 한 줄 용도(`tagline`) → 버전 → 플랫폼 → 다운로드 수. 버전은 실제 릴리스 태그(`Beta-Ver.X.Y.Z`) 그대로 씁니다. 그 밖의 설명은 넣지 않습니다. |
| 프로그램 페이지 | 이름·한 줄 용도·다운로드 → 실행 화면 → 소개 → 기능 → 필요 사항(요구사항·배포 형태·검증 상태) → 최근 업데이트 3개 → 링크 |
| README | 프로그램명 → 상태·버전 → 용도 → 다운로드·사용 안내 → 제작자 → 기능 → 요구사항과 상태 → 사용법 → 선택 항목 → 라이선스·공개 정책 |

- 베타·Preview는 **테스트 중**, 일반 공개 배포본은 **공개 배포**로 표시합니다. 일반 릴리스라는 이유만으로 검증 완료를 뜻하는 표현을 쓰지 않습니다.
- 요구사항에는 실제 실행 환경을, 배포 형태에는 설치형·ZIP·포터블과 준비 중인 OS를 구분해 적습니다.
- 확인한 범위와 미검증 범위를 함께 적고, 공개된 검증 결과가 없으면 그 사실을 명시합니다.
- 다운로드는 실제 배포 자산 또는 해당 버전의 릴리스 페이지로 연결합니다. 베타에 `/releases/latest`를 쓰지 않습니다.
- 상세 사용법, 알려진 한계, 저작권과 라이선스 고지는 유지합니다. 개발·빌드와 업데이트 내역은 필요한 프로그램에 추가합니다.
- 기능·버전·배포 파일이 바뀌면 저장소 소개문, README와 `programs.js`의 관련 내용을 함께 확인합니다.

## 글꼴 라이선스

Pretendard, Space Grotesk, JetBrains Mono는 SIL Open Font License 1.1을 따릅니다. 사본은 `assets/fonts/pretendard/LICENSE.txt`와 `assets/fonts/OFL.txt`에 있습니다.

공개 자료에는 [VULCAN 공개 정책 v0.3](https://github.com/unknown8563/RawBaker/blob/main/PUBLICATION_POLICY.md)을 적용합니다.

<!-- publication_classification: public; publication_policy: VULCAN-0.3 -->

작성자 : IGNIS - Claude Code / Unknown · YouTube @unknown8563
