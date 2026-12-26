# 수학 한 걸음 · 초등학교 5학년

두 학기 12개 단원의 예습서와 문제집, 해설을 함께 읽는 학습 사이트입니다. 2022 개정 교육과정과 여러 교재의 공통 주제를 바탕으로 만든 자료입니다.

[학습 사이트 열기](https://keimania.github.io/math-grade5/) · [오답노트](https://keimania.github.io/math-grade5/notebook.html) · [인쇄용 이용 안내](https://keimania.github.io/math-grade5/guide.html)

## 처음 시작할 때

홈에서 학습자 표시를 고릅니다. 같은 브라우저를 여러 명이 쓸 때는 새싹, 햇살, 바다, 별빛을 한 명씩 정해 두세요. 첫걸음을 읽고 기초, 응용, 서술형 순으로 풀어 보세요. 단원마다 심화 풀이 두 편을 읽은 뒤 도전 응용 17~20번을 풀 수 있어요. 심화 문제는 직접 만든 경시 유형입니다.

## 답을 쓰고 채점하기

숫자 칸 옆에 단위가 있으면 숫자만 써도 됩니다. 분수는 2/3, 대분수는 1 2/3처럼 쓰고 여러 수는 쉼표로 구분하세요. 분수나 여러 답을 입력하는 칸을 누르면 필요한 기호 버튼이 나타납니다. 약분, 대분수, 특정 분모를 요구하면 모양도 맞춰야 합니다. 순서를 묻는 문제는 순서도 채점합니다.

각 문제의 채점 버튼을 누르세요. 문제집에서 이 쪽 채점을 누르면 모든 칸을 채운 문제만 확인합니다. 서술형은 수치와 핵심 판단을 자동 채점합니다. 직접 쓴 설명이나 여러 풀이 방법은 예시 답안과 기준을 보며 스스로 점검합니다.

## 오답노트로 복습하기

틀린 문제가 다시 풀기에 모입니다. 학기, 단원, 유형을 선택해 빈칸에 새 답을 쓰세요. 지난 오답 보기에서 이전 답을 확인하고 나만의 메모를 남길 수 있습니다. 맞히면 해결한 문제로 옮겨지고, 다시 틀리면 복습 목록에 돌아옵니다.

## 기록 저장과 개인정보

답과 메모, 읽은 위치는 선택한 학습자의 브라우저 저장 공간에만 남습니다. 로그인과 서버 전송, 기기 간 동기화 기능은 없습니다. 학습자 표시는 같은 기기에서 기록을 구분하는 기능이며 비밀번호로 보호되지 않습니다. 이름이나 연락처는 적지 마세요. 브라우저 데이터를 삭제하거나 비공개 창을 닫으면 기록이 사라질 수 있습니다.

## 인쇄와 오프라인 이용

교재에서 단원과 유형을 선택하고 선택 인쇄를 누르거나 전체 PDF를 열어 A4에 인쇄하세요. 오답노트는 현재 목록의 문제와 풀이 공간만 인쇄합니다. 오프라인에서는 ZIP을 풀고 index.html을 열어 읽을 수 있습니다. 파일로 열면 브라우저에 따라 페이지 간 저장이 제한될 수 있으므로 채점과 오답노트는 사이트에서 사용하세요.

## 수록 자료

각 학기에 첫걸음 48문제와 연습 120문제가 있습니다. 두 학기를 합쳐 자동 채점 336문제이며 이 중 도전 응용은 48문제입니다.

| 학기 | 개념 예습서 | 연습 문제집 | 정답과 해설 |
| --- | --- | --- | --- |
| 1학기 | [웹](https://keimania.github.io/math-grade5/concept.html) · [PDF](pdf/s1-concept.pdf) | [웹](https://keimania.github.io/math-grade5/work.html) · [PDF](pdf/s1-work.pdf) | [웹](https://keimania.github.io/math-grade5/solutions.html) · [PDF](pdf/s1-solutions.pdf) |
| 2학기 | [웹](https://keimania.github.io/math-grade5/concept2.html) · [PDF](pdf/s2-concept.pdf) | [웹](https://keimania.github.io/math-grade5/work2.html) · [PDF](pdf/s2-work.pdf) | [웹](https://keimania.github.io/math-grade5/solutions2.html) · [PDF](pdf/s2-solutions.pdf) |

## 구성과 배포

저장소 루트의 정적 파일을 GitHub Pages에서 제공합니다. 별도 빌드나 계정 없이 작동합니다. 로컬 점검 시 저장소 폴더에서 다음 명령을 실행하고 [로컬 목차](http://127.0.0.1:8000/)를 여세요.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

- `index.html`은 통합 목차, `notebook.html`은 복습 화면, `guide.html`은 웹 이용 안내입니다.
- `concept`, `work`, `solutions`로 시작하는 HTML은 교재입니다. 이름 끝의 2는 2학기입니다.
- `questions.js`의 문항 ID로 교재와 채점 기록을 연결합니다. 문항을 고칠 때 같은 문제의 ID를 유지하고 해설과 입력 기준, PDF도 함께 확인합니다.
- `study.js`는 브라우저 안에서의 채점과 기록 관리를, `study.css`는 입력 화면과 인쇄 스타일을 담당합니다. 정답이 공개된 자율 학습용 사이트입니다.

## 참고 자료

[교육부 교육과정 고시](https://www.moe.go.kr/boardCnts/viewRenew.do?boardID=141&boardSeq=93458&lev=0&m=040401&opType=N&page=1&s=moe&searchType=null&statusYN=W)와 각 개념서 마지막 쪽의 성취기준 및 교재 대조 자료를 참조하세요.
