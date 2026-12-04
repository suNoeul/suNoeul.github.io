# suNoeul 개인 홈페이지

GitHub Pages로 배포하는 개인 academic homepage입니다.

홈페이지 안에 들어가는 본문은 영어로 간결하게 작성하고, 이 README처럼 관리자가 보는 문서는 한국어로 작성합니다.

## 현재 방향

- 디자인은 Jon Barron의 academic homepage처럼 단순하고 단정한 텍스트 중심 스타일을 참고합니다.
- 복잡한 프레임워크 없이 `index.html`, `style.css`만으로 관리합니다.
- 논문, CV, GitHub, 이메일, 연구실 링크를 가장 먼저 보여줍니다.
- 홈페이지는 `assets/cv/soonho_kim_cv.pdf`를 최신 CV로 연결합니다.

## 폴더 구조

```text
.
├── assets/
│   ├── cv/              # 홈페이지가 직접 링크하는 최신 CV PDF
│   └── figures/         # 논문 썸네일, 프로필 이미지, 프로젝트 이미지
│       ├── thumbs/      # 사진 격자에 쓰는 축소본(짧은 변 800px, 메타데이터 없음)
│       └── large/       # 사진을 눌렀을 때 뷰어에 뜨는 크기(긴 변 2000px, 메타데이터 없음)
├── _originals/          # 원본 사진(git 제외, 이 컴퓨터에만 있음)
├── cv/                  # CV 원본 소스와 로컬 빌드 산출물
├── scripts/             # 로컬 관리 스크립트
├── index.html
├── lightbox.js          # 이미지를 눌렀을 때 뜨는 뷰어
└── style.css
```

사진을 추가하거나 바꾸면 `uv run --with pillow python scripts/make-photo-sizes.py`로 `thumbs/`와 `large/`를 다시 만듭니다.

CV는 `cv/soonho_kim_cv.tex`를 원본으로 관리하고, 로컬에서 PDF를 구워 `assets/cv/soonho_kim_cv.pdf`로 복사합니다.

```bash
scripts/build-cv.sh
```

현재 스크립트는 `latexmk`가 필요합니다. 로컬에 TeX 배포판을 설치한 뒤 실행하면 됩니다.

## 로컬 확인

```bash
cd /Users/snow/Workspace/personal/suNoeul.github.io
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
