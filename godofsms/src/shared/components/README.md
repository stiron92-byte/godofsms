# Components 폴더

이 폴더에는 앱 전체에서 재사용할 수 있는 공통 컴포넌트들이 포함됩니다.

## 예시

### Button.js
커스텀 버튼 컴포넌트
```javascript
export const Button = ({ title, onPress, variant }) => { ... };
```

### Input.js
커스텀 입력 필드 컴포넌트
```javascript
export const Input = ({ value, onChange, placeholder }) => { ... };
```

### Card.js
카드 컴포넌트
```javascript
export const Card = ({ children, style }) => { ... };
```

### Loading.js
로딩 인디케이터 컴포넌트
```javascript
export const Loading = ({ size, color }) => { ... };
```

## 사용 예
```javascript
import { Button, Input, Card } from '@/shared/components';
```

