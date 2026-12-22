import { ShowExportFormat, ShowExportRequest, useExportShowList } from '@boolti/api';
import { DownloadIcon } from '@boolti/icon';
import { useDialog, useDropdown, useToast } from '@boolti/ui';
import { useState } from 'react';

import { DIALOG_TITLE, DOWNLOAD_TOAST, PersonalInfoKind, UNMASK_TOAST } from './constants';
import ListDownloadForm from './ListDownloadForm';
import Styled from './PersonalInfoAccess.styles';
import PhoneUnmaskForm, { PhoneUnmaskFormValues } from './PhoneUnmaskForm';
import usePersonalInfoPermission from './usePersonalInfoPermission';

const FORMAT_LABEL: Record<ShowExportFormat, string> = {
  xlsx: '엑셀 파일 (.xlsx)',
  csv: 'CSV 파일 (.csv)',
};

const saveFile = (blob: Blob, fileName: string) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // 클릭 직후 바로 해제하면 일부 브라우저가 내려받기 전에 URL 을 잃는다.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

interface UnmaskDialogContentProps {
  kind: PersonalInfoKind;
  onUnmask: (values: PhoneUnmaskFormValues) => Promise<void>;
  onDone: () => void;
}

/** 다이얼로그 내용은 열 때의 요소로 고정되므로, 제출 중 상태는 내용 안에서 갖는다. */
const UnmaskDialogContent = ({ kind, onUnmask, onDone }: UnmaskDialogContentProps) => {
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  return (
    <PhoneUnmaskForm
      kind={kind}
      isSubmitting={isSubmitting}
      onSubmit={async (values) => {
        setIsSubmitting(true);
        try {
          await onUnmask(values);
          onDone();
        } catch {
          toast.error(UNMASK_TOAST.unmaskFailed);
          setIsSubmitting(false);
        }
      }}
    />
  );
};

interface DownloadDialogContentProps {
  showId: number;
  kind: PersonalInfoKind;
  format: ShowExportFormat;
  onDone: () => void;
}

const DownloadDialogContent = ({ showId, kind, format, onDone }: DownloadDialogContentProps) => {
  const toast = useToast();
  const { mutateAsync, isLoading } = useExportShowList(showId);

  const download = async (request: ShowExportRequest) => {
    try {
      const { blob, fileName } = await mutateAsync(request);
      saveFile(blob, fileName);
      toast.success(DOWNLOAD_TOAST.done);
      onDone();
    } catch {
      toast.error(DOWNLOAD_TOAST.failed);
    }
  };

  return kind === 'visitors' ? (
    <ListDownloadForm
      kind="visitors"
      format={format}
      isSubmitting={isLoading}
      onSubmit={download}
    />
  ) : (
    <ListDownloadForm
      kind="payments"
      format={format}
      isSubmitting={isLoading}
      onSubmit={download}
    />
  );
};

interface Props {
  showId: number;
  kind: PersonalInfoKind;
  isUnmasked: boolean;
  onUnmask: (values: PhoneUnmaskFormValues) => Promise<void>;
}

/** 목록 아래의 [연락처 마스킹 해제]와 [다운로드]. 도우미가 누르면 권한 안내만 보여 준다. */
const PersonalInfoActions = ({ showId, kind, isUnmasked, onUnmask }: Props) => {
  const unmaskDialog = useDialog();
  const downloadDialog = useDialog();
  const { isOpen, dropdownRef, toggleDropdown } = useDropdown();
  const { ensureAllowed } = usePersonalInfoPermission();

  const openUnmaskDialog = async () => {
    if (!(await ensureAllowed('unmask'))) return;
    unmaskDialog.open({
      title: DIALOG_TITLE.unmask,
      content: <UnmaskDialogContent kind={kind} onUnmask={onUnmask} onDone={unmaskDialog.close} />,
    });
  };

  const openDownloadMenu = async () => {
    if (!isOpen && !(await ensureAllowed('download'))) return;
    toggleDropdown();
  };

  const openDownloadDialog = (format: ShowExportFormat) => {
    toggleDropdown();
    downloadDialog.open({
      title: DIALOG_TITLE.download,
      content: (
        <DownloadDialogContent
          showId={showId}
          kind={kind}
          format={format}
          onDone={downloadDialog.close}
        />
      ),
    });
  };

  return (
    <Styled.ActionGroup>
      <Styled.ActionButton type="button" disabled={isUnmasked} onClick={openUnmaskDialog}>
        연락처 마스킹 해제
      </Styled.ActionButton>
      <Styled.DownloadDropdown ref={dropdownRef}>
        <Styled.ActionButton
          type="button"
          aria-haspopup="menu"
          aria-expanded={isOpen}
          onClick={openDownloadMenu}
        >
          <DownloadIcon />
          다운로드
        </Styled.ActionButton>
        {isOpen && (
          <Styled.DownloadMenu role="menu">
            {(Object.keys(FORMAT_LABEL) as ShowExportFormat[]).map((format) => (
              <li key={format} role="none">
                <Styled.DownloadMenuItem
                  type="button"
                  role="menuitem"
                  onClick={() => openDownloadDialog(format)}
                >
                  {FORMAT_LABEL[format]}
                </Styled.DownloadMenuItem>
              </li>
            ))}
          </Styled.DownloadMenu>
        )}
      </Styled.DownloadDropdown>
    </Styled.ActionGroup>
  );
};

export default PersonalInfoActions;
