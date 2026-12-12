import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { InterviewPage } from '@/pages/InterviewPage';

function renderInterview(path = '/interview') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <InterviewPage />
    </MemoryRouter>,
  );
}

afterEach(() => localStorage.clear());

describe('InterviewPage', () => {
  it('opens directly in Mock Interview mode with a question card and voice practice box', () => {
    renderInterview();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('ซ้อมพูดสัมภาษณ์ฝึกงาน');
    expect(screen.getByRole('button', { name: 'สุ่มคำถามใหม่' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'ฝึกพูดออกเสียง' })).toBeInTheDocument();
  });

  it('switches to the Q&A study guide and filters by category', () => {
    renderInterview('/interview?set=guide');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('คลังคำถามสัมภาษณ์ฝึกงาน');
    expect(screen.getByText('Jikoshōkai o onegaishimasu.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'สายงาน & ประสบการณ์' }));
    expect(screen.queryByText('Jikoshōkai o onegaishimasu.')).not.toBeInTheDocument();
    expect(screen.getByText('Donna shigoto ni kyōmi ga arimasuka?')).toBeInTheDocument();
  });

  it('personalizes answer scripts locally using the optional profile form', () => {
    renderInterview('/interview?set=guide');
    fireEvent.click(
      screen.getByRole('button', { name: /ปรับข้อมูลส่วนตัวในบทพูด/ }),
    );
    fireEvent.change(screen.getByPlaceholderText('เช่น Taro'), {
      target: { value: 'Kenji' },
    });
    expect(screen.getByText(/Watashi wa Kenji desu\./)).toBeInTheDocument();
  });
});
