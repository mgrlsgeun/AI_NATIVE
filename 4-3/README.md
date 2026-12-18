# 보안의 빈틈 | 사고로 배우는 ISMS-P

Ring 홈캠 사례로 영상 열람 권한을 점검하는 방법을 소개합니다.

[Notion 프로젝트 페이지](https://app.notion.com/p/43a06342dc008153a959f379a23a1b48) · [단계 설명](워크플로우설명.md) · [프롬프트](프롬프트템플릿.md)

현재 Notion은 비공개 초안입니다. ChatGPT와 이미지 생성 도구로 만든 예시를 Notion 플러그인으로 저장했습니다. Node.js 코드는 오프라인 검사를 통과했고 실제 API 연동은 검증 전입니다.

## 결과물

[Instagram](결과물/인스타그램.md) · [블로그](결과물/블로그.md) · [X](결과물/X_트위터.md) · [공식 자료](결과물/근거.md)

![홈캠과 열쇠](결과물/대표이미지.png)

## 실행 방법

Node.js 22 이상에서 이 폴더를 열고 실행합니다.

- 샘플 검사 — `node run.mjs --test`
- Notion 저장 — `node run.mjs --sample`. 상위 페이지에 쓰기 권한을 부여하고 NOTION_TOKEN과 NOTION_PAGE_ID를 환경 변수로 설정합니다.
- 새 원고와 이미지 생성 및 저장 — `node run.mjs "Ring 영상 열람 권한" 결과물/근거.md`. OPENAI_API_KEY가 추가로 필요하며 API 비용이 발생할 수 있습니다. 공개 가능한 근거만 사용합니다.

![워크플로우 구조](워크플로우구조.png)
