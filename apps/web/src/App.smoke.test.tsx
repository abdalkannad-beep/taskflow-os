/** @vitest-environment jsdom */
import { expect, test, vi, beforeEach, afterEach } from 'vitest';
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
import { createRoot, type Root } from 'react-dom/client';
import { act } from 'react';
import { App } from './App';
import { useAuthStore } from './store/authStore';
import { useUiStore } from './store/uiStore';
import { useTaskStore } from './store/taskStore';

function setNativeValue(element: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const descriptor = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element), 'value');
  descriptor?.set?.call(element, value);
  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
}

const ctx = {
  setTransform: vi.fn(), createLinearGradient: vi.fn(() => ({ addColorStop: vi.fn() })),
  createRadialGradient: vi.fn(() => ({ addColorStop: vi.fn() })), fillRect: vi.fn(),
  beginPath: vi.fn(), arc: vi.fn(), fill: vi.fn(), ellipse: vi.fn(), stroke: vi.fn(),
  moveTo: vi.fn(), lineTo: vi.fn(), quadraticCurveTo: vi.fn(), clearRect: vi.fn(),
  set fillStyle(_value: unknown) {}, set strokeStyle(_value: unknown) {}, set lineWidth(_value: unknown) {}
};

beforeEach(() => {
  localStorage.clear();
  useAuthStore.setState({ user: null, loading: false, error: '' });
  useUiStore.setState({ view: 'dashboard', commandOpen: false });
  useTaskStore.setState({ filters: { query: '', status: 'all', priority: 'all', category: 'all', projectId: 'all', date: 'all' } });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx as unknown as CanvasRenderingContext2D);
  vi.stubGlobal('innerWidth', 1200);
  vi.stubGlobal('innerHeight', 800);
  vi.stubGlobal('requestAnimationFrame', vi.fn(() => 1));
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: vi.fn() })));
});

afterEach(() => { vi.restoreAllMocks(); });

test('renders the app authentication screen without crashing', async () => {
  const container = document.createElement('div');
  let root: Root;
  await act(async () => { root = createRoot(container); root.render(<App />); });
  expect(container.textContent).toContain('TaskFlow OS');
  expect(container.textContent).toContain('دخول تجريبي');
  await act(async () => { root!.unmount(); });
});


test('opens the demo workspace without crashing', async () => {
  const container = document.createElement('div');
  let root: Root;
  await act(async () => { root = createRoot(container); root.render(<App />); });
  const demoButton = Array.from(container.querySelectorAll('button')).find((button) => button.textContent?.includes('دخول تجريبي')) as HTMLButtonElement;
  expect(demoButton).toBeTruthy();
  await act(async () => { demoButton.click(); });
  expect(container.textContent).toContain('محرك التجربة');
  await act(async () => { root!.unmount(); });
});

test('opens every main branch without crashing', async () => {
  const container = document.createElement('div');
  let root: Root;
  await act(async () => { root = createRoot(container); root.render(<App />); });
  const demoButton = Array.from(container.querySelectorAll('button')).find((button) => button.textContent?.includes('دخول تجريبي')) as HTMLButtonElement;
  await act(async () => { demoButton.click(); });
  const labels = ['مركز الطالب','المهام','المشاريع','التقويم','كانبان','التركيز','العادات','الإنجازات','المساعد','نواة الذكاء','الملفات','المزامنة','النشاط','الأتمتة','البيئة','الإنتاجية','التعاون','سطح المكتب والجوال','التحليلات','الإصدار','الإعدادات'];
  for (const label of labels) {
    const button = Array.from(container.querySelectorAll('nav button')).find((item) => item.textContent?.includes(label)) as HTMLButtonElement;
    expect(button, `missing ${label}`).toBeTruthy();
    await act(async () => { button.click(); });
    expect(container.textContent).toContain(label);
  }
  await act(async () => { root!.unmount(); });
});

test('creates a task with an exact reminder time, toggles and deletes it', async () => {
  const container = document.createElement('div');
  let root: Root;
  await act(async () => { root = createRoot(container); root.render(<App />); });
  const demoButton = Array.from(container.querySelectorAll('button')).find((button) => button.textContent?.includes('دخول تجريبي')) as HTMLButtonElement;
  await act(async () => { demoButton.click(); });
  const tasksButton = Array.from(container.querySelectorAll('nav button')).find((item) => item.textContent?.includes('المهام')) as HTMLButtonElement;
  await act(async () => { tasksButton.click(); });
  await act(async () => {
    useTaskStore.getState().addTask({
      title: 'اختبار تذكير المذاكرة',
      dueAt: '2030-01-01T12:00',
      reminderAt: '2030-01-01T11:50',
      reminderMinutesBefore: 10,
      estimatedMinutes: 30,
      priority: 'high',
      category: 'study',
      tags: ['اختبار']
    });
  });
  expect(container.textContent).toContain('اختبار تذكير المذاكرة');
  expect(container.textContent).toContain('التذكير:');
  const taskCard = Array.from(container.querySelectorAll('[data-task-id]')).find((el) => el.textContent?.includes('اختبار تذكير المذاكرة')) as HTMLElement;
  expect(taskCard).toBeTruthy();
  const toggle = taskCard.querySelector('button[aria-label="تبديل الحالة"]') as HTMLButtonElement;
  await act(async () => { toggle.click(); });
  expect(taskCard.className).toContain('done');
  const deleteButton = taskCard.querySelector('button[aria-label="حذف"]') as HTMLButtonElement;
  await act(async () => { deleteButton.click(); });
  expect(container.textContent).not.toContain('اختبار تذكير المذاكرة');
  await act(async () => { root!.unmount(); });
});
