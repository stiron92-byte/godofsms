# Utils 폴더

이 폴더에는 앱 전체에서 사용되는 유틸리티 함수들이 포함됩니다.

## 예시

### formatters.js
날짜, 숫자, 문자열 등의 포맷팅 함수
```javascript
export const formatDate = (date) => { ... };
export const formatCurrency = (amount) => { ... };
```

### validators.js
입력값 검증 함수
```javascript
export const validateEmail = (email) => { ... };
export const validatePhone = (phone) => { ... };
```

### helpers.js
기타 도우미 함수들
```javascript
export const debounce = (func, delay) => { ... };
export const throttle = (func, limit) => { ... };
```

## 사용 예
```javascript
import { formatDate, validateEmail } from '@/shared/utils';
```

