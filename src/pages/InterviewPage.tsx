import { useSearchParams } from 'react-router-dom';
import { PageContainer } from '@/components/layout/PageContainer';
import { PageHero } from '@/components/layout/PageHero';
import { SetSwitch, type SwitchSet } from '@/components/ui/SetSwitch';
import { InterviewView, type InterviewMode } from '@/features/interview/InterviewView';
import { usePageTitle } from '@/hooks/usePageTitle';

const MODES: SwitchSet[] = [
  { param: 'mock', label: 'ซ้อมพูดสุ่มคำถาม' },
  { param: 'guide', label: 'คลังคำถาม-คำตอบ' },
];

function modeFromParam(value: string | null): InterviewMode {
  return value === 'guide' ? 'guide' : 'mock';
}

/**
 * Internship Interview Practice page (N5-N4):
 * Defaults straight into Mock Interview mode so students can start practicing immediately,
 * and allows switching to the full Q&A Study Guide via the top pill or left sidebar.
 */
export function InterviewPage() {
  const [params, setParams] = useSearchParams();
  const mode = modeFromParam(params.get('set'));

  usePageTitle(mode === 'guide' ? 'คลังคำถามสัมภาษณ์' : 'ซ้อมพูดสัมภาษณ์');

  return (
    <PageContainer>
      <PageHero
        eyebrow={mode === 'guide' ? 'Interview Guide · N5–N4' : 'Mock Interview · N5–N4'}
        title={mode === 'guide' ? 'คลังคำถามสัมภาษณ์ฝึกงาน' : 'ซ้อมพูดสัมภาษณ์ฝึกงาน'}
        subtitle={
          mode === 'guide'
            ? 'รวมสคริปต์แนะนำตัว คำถามสาย Developer และประโยคเอาตัวรอด พร้อมเสียงอ่าน'
            : 'สุ่มคำถามจากผู้สัมภาษณ์ กดฟังคำถามแล้วกดค้างพูดตอบเป็นภาษาญี่ปุ่น'
        }
        titleKey={mode}
      />
      <SetSwitch
        sets={MODES}
        activeParam={mode}
        onChange={(param) => setParams({ set: param })}
        label="เลือกโหมดฝึกสัมภาษณ์"
      />
      <div className="pt-8 pb-section">
        <InterviewView mode={mode} />
      </div>
    </PageContainer>
  );
}
