# 사주 × MBTI 궁합 💖

전통 명리학(사주 일간·오행)과 MBTI 성격 유형을 결합한 재미·참고용 궁합 분석 웹앱.

## ✨ 특징

- 🔒 **데이터 무수집**: 입력 정보를 서버로 전송하거나 저장하지 않음 (모든 계산 클라이언트 사이드)
- 🌐 **API 키 불필요**: 외부 API 호출 0
- 📱 **모바일 최적화**: 반응형 디자인
- 🎨 **8개 분석 섹션**: 점수, 찰떡/환장 포인트, 꿀팁, 연도 운세, 결혼 시기, 데이트 장소, 추천 음식, 커플 색상

## 🛠️ 기술 스택

- 순수 HTML / CSS / Vanilla JavaScript (빌드 도구 없음)
- [lunar-javascript](https://github.com/6tail/lunar-javascript) (CDN) — 양력↔음력 + 사주 계산

## 🚀 로컬 실행

```bash
python3 -m http.server 8765 --bind 127.0.0.1
# → http://localhost:8765
```

또는 어떤 정적 파일 서버도 가능 (Vercel, Netlify, Cloudflare Pages 등).

## 📂 프로젝트 구조

```
saju-mbti/
├── index.html          # 메인 (입력 폼 + 결과)
├── privacy.html        # 개인정보처리방침
├── terms.html          # 이용약관 + 면책 고지
├── app.js              # 사주 변환 + 분석 로직
├── style.css           # 전체 스타일
└── data/
    ├── mbti/           # 16개 MBTI 프로파일 (md)
    ├── ohaeng/         # 5개 오행 프로파일 (md)
    └── rules/          # 상생상극 + 4축 룰
```

## ⚠️ 면책

본 결과는 전통 명리학과 MBTI 이론을 결합한 **재미·참고용 콘텐츠**입니다.
결혼·이별·이직 등 인생의 중요한 결정의 근거로 사용하지 마세요.

---

© 2026 · 재미로 보세요 🍀
