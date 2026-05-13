# suNoeul

GitHub Pages용 개인 홈페이지입니다.

## 로컬에서 확인

브라우저로 `index.html`을 열거나 간단한 정적 서버를 실행합니다.

```bash
python3 -m http.server 8000
```

이후 `http://localhost:8000`으로 접속합니다.

## GitHub Pages 배포

GitHub 사용자명이 `suNoeul`이라면 repository 이름을 `suNoeul.github.io`로 만드는 것이 개인 홈페이지 주소에 가장 적합합니다.

```bash
git remote add origin https://github.com/suNoeul/suNoeul.github.io.git
git branch -M main
git push -u origin main
```

배포 후 주소는 다음과 같습니다.

```text
https://suNoeul.github.io
```
