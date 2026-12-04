# 할 일 관리 앱 — 프로젝트 계획

## 개요

PRD 기반 칸반 할 일 관리 앱. Yearly Goal → Weekly Plan → Task 계층 구조로 목표와 실행을 연결하고, 드래그앤드롭으로 상태(todo/doing/done)를 변경하면 주간 진행률이 자동 반영된다.

---

## 기술 스택

| 영역 | 선택 | 이유 |
|---|---|---|
| 프레임워크 | Next.js (App Router) | 기존 프로젝트 |
| 언어 | TypeScript | 타입 안전성 |
| 스타일 | Tailwind CSS | 기존 프로젝트 |
| 상태 관리 | Zustand | 가볍고 persist 미들웨어로 localStorage 연동 간단 |
| 드래그앤드롭 | @dnd-kit/core | React 18 호환, 접근성 지원 |
| 날짜 처리 | date-fns | 경량, 주간 범위 계산 |
| 저장소 | localStorage (Zustand persist) | 서버 불필요, 개인 사용자 대상 |

---

## 데이터 모델

```ts
// 1년 목표
interface YearlyGoal {
  id: string
  title: string
  description: string
  year: number
  createdAt: string
  updatedAt: string
}

// 주간 계획
interface WeeklyPlan {
  id: string
  title: string
  weekStart: string   // ISO date
  weekEnd: string     // ISO date
  yearlyGoalId: string | null
  // progress는 저장하지 않음 → selector에서 tasks 기준으로 파생 계산
  createdAt: string
  updatedAt: string
}

// 할 일
interface Task {
  id: string
  title: string
  description: string
  date: string        // ISO date
  status: 'todo' | 'doing' | 'done'
  weeklyPlanId: string | null
  createdAt: string
  updatedAt: string
}
```

---

## 화면 구성

```
/              → /board 로 리다이렉트
/board         → 보드 (칸반: todo / doing / done)
/weekly        → 주간 계획 목록 + 진행률
/goals         → 1년 목표 목록
```

> 라우트 그룹 `(todo)`는 URL에 포함되지 않으므로, `(todo)/board/page.tsx`의 실제 경로는 `/board`다.
> 루트(`/`)는 `src/app/page.tsx`에서 `redirect('/board')` 처리한다.

---

## 구현 단계

### Phase 1 — 기반 (스토어 + 타입)

1. **패키지 설치**
   ```
   npm install zustand @dnd-kit/core @dnd-kit/sortable date-fns
   ```

2. **타입 정의** `src/types/todo.ts`
   - `YearlyGoal`, `WeeklyPlan`, `Task` 인터페이스
   - `TaskStatus` 유니온 타입

3. **Zustand 스토어** `src/store/todoStore.ts`
   - `goals`, `weeklyPlans`, `tasks` 슬라이스
   - CRUD 액션
   - `selectWeeklyProgress(weeklyPlanId)` selector — tasks에서 done 카운트 / 전체 카운트 × 100을 매번 파생 계산 (저장·수동 갱신 없음)
   - `localStorage` persist 미들웨어 적용 (`name`, `version: 1`, `migrate` 지정)

4. **Hydration 대응** `src/store/useHydrated.ts`
   - persist에 `skipHydration: true` 설정 후 클라이언트에서 `rehydrate()` 호출
   - `hasHydrated` 플래그(또는 `useHydrated` 훅)로 복원 완료 전에는 로딩/스켈레톤 렌더링
   - 스토어를 쓰는 페이지·컴포넌트는 `'use client'`로 선언해 SSR 결과와 불일치 방지

### Phase 2 — P0 화면

4. **보드 페이지** `src/app/(todo)/board/page.tsx`
   - 3컬럼 레이아웃 (todo / doing / done)
   - `@dnd-kit` DndContext + SortableContext
   - 카드를 다른 컬럼으로 이동 → `setTaskStatus` 호출
   - 실패 시 원래 컬럼 복원 + 에러 토스트

5. **Task 카드 컴포넌트** `src/components/todo/TaskCard.tsx`
   - 제목, 날짜, 연결된 주간 계획 이름 표시
   - 드래그 핸들
   - 수정 / 삭제 버튼 (인라인 또는 모달)

6. **Task 생성·수정 모달** `src/components/todo/TaskModal.tsx`
   - 제목, 설명, 날짜 (date picker)
   - 주간 계획 선택 (옵션)
   - 상태 선택

7. **주간 계획 페이지** `src/app/(todo)/weekly/page.tsx`
   - WeeklyPlan 카드 목록
   - 진행률 바
   - 연결된 1년 목표 이름 표시
   - 생성·수정·삭제

8. **1년 목표 페이지** `src/app/(todo)/goals/page.tsx`
   - YearlyGoal 카드 목록
   - 연결된 주간 계획 개수 표시
   - 생성·수정·삭제

9. **공통 레이아웃·네비게이션** `src/app/(todo)/layout.tsx`
   - 보드 / 주간 / 목표 탭 네비게이션

### Phase 3 — P1 (선택)

10. 1년 목표 진행률 (연결된 주간 계획 진행률 평균)
11. 날짜 / 주간 / 목표별 필터
12. 컬럼 내 카드 순서 변경
13. 트리 뷰 (목표 → 주간 → 할 일)

---

## 진행률 계산 규칙

```
progress = done_tasks / total_linked_tasks × 100
         = 0  (linked tasks가 없을 때)
```

**재계산 트리거:** Task 생성 / 삭제 / 상태 변경 / `weeklyPlanId` 변경

스토어 액션에서 위 4가지 상황마다 `updateProgress(weeklyPlanId)` 호출.

---

## 삭제 정책

- YearlyGoal 삭제 → 연결된 WeeklyPlan의 `yearlyGoalId = null` (데이터 유지)
- WeeklyPlan 삭제 → 연결된 Task의 `weeklyPlanId = null` (데이터 유지)

---

## 파일 구조

```
src/
├── types/
│   └── todo.ts
├── store/
│   └── todoStore.ts
├── components/
│   └── todo/
│       ├── TaskCard.tsx
│       ├── TaskModal.tsx
│       ├── WeeklyPlanCard.tsx
│       ├── WeeklyPlanModal.tsx
│       ├── GoalCard.tsx
│       └── GoalModal.tsx
└── app/
    └── (todo)/
        ├── layout.tsx
        ├── board/
        │   └── page.tsx
        ├── weekly/
        │   └── page.tsx
        └── goals/
            └── page.tsx
```

---

## 체크리스트

### Phase 1
- [ ] 패키지 설치
- [ ] `src/types/todo.ts` 작성
- [ ] `src/store/todoStore.ts` 작성 (CRUD + progress 계산)

### Phase 2
- [ ] 공통 레이아웃 + 네비게이션
- [ ] 보드 페이지 (칸반 + DnD)
- [ ] TaskCard 컴포넌트
- [ ] TaskModal (생성·수정)
- [ ] 주간 계획 페이지
- [ ] 1년 목표 페이지

### Phase 3 (선택)
- [ ] 목표 진행률 집계
- [ ] 필터
- [ ] 컬럼 내 순서 변경
- [ ] 트리 뷰
