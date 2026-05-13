# suNoeul 개인 홈페이지

GitHub Pages로 배포하는 개인 academic homepage입니다.

홈페이지 안에 들어가는 본문은 영어로 간결하게 작성하고, 이 README처럼 관리자가 보는 문서는 한국어로 작성합니다.

## 현재 방향

- 디자인은 Jon Barron의 academic homepage처럼 단순하고 단정한 텍스트 중심 스타일을 참고합니다.
- 복잡한 프레임워크 없이 `index.html`, `style.css`만으로 관리합니다.
- 논문, CV, GitHub, 이메일, 연구실 링크를 가장 먼저 보여줍니다.
- CV 파일은 현재 `Soonho_KIM_CV.pdf`를 연결해두었지만, 학부 졸업 시점 기준이라면 추후 업데이트가 필요합니다.

## 로컬 확인

```bash
cd /workspace/suNoeul
python3 -m http.server 8000
```

이후 브라우저에서 `http://localhost:8000`으로 접속합니다.

## 배포

파일 수정 후 아래처럼 커밋하고 push하면 GitHub Pages가 자동으로 업데이트합니다.

```bash
git add .
git commit -m "Update homepage"
git push
```

배포 주소:

```text
https://suNoeul.github.io
```

## 연결 정보

- GitHub: https://github.com/suNoeul
- Email: rlatnsgh0708@snu.ac.kr
- Lab: https://jaesik.info/lab
- Paper: https://arxiv.org/abs/2605.03337
