import { HostType } from '@boolti/api/src/types/host';
import { useAlert } from '@boolti/ui';
import { useAtom } from 'jotai';
import { useCallback } from 'react';

import { myHostInfoAtom } from '~/components/ShowDetailLayout';

/** 연락처 마스킹 해제와 명단 다운로드는 주최자와 관리자만 쓸 수 있다. 도우미는 안내 팝업을 본다. */
const ALLOWED_HOST_TYPES = [HostType.MAIN, HostType.MANAGER];

const FEATURE_NAME = {
  unmask: '연락처 마스킹 해제',
  download: '명단 다운로드',
} as const;

const usePersonalInfoPermission = () => {
  const [myHostInfo] = useAtom(myHostInfoAtom);
  const alert = useAlert();

  const isAllowed = !!myHostInfo && ALLOWED_HOST_TYPES.includes(myHostInfo.type);

  /** 권한이 있으면 true. 없으면 안내 팝업을 띄우고 false. */
  const ensureAllowed = useCallback(
    async (feature: keyof typeof FEATURE_NAME) => {
      if (isAllowed) return true;
      // 권한 정보를 아직 못 받았으면 도우미로 단정하지 않고 막기만 한다.
      if (!myHostInfo) return false;

      await alert(
        <>
          현재 {myHostInfo.hostName}님의 권한은 <b>도우미</b> 입니다.
          <br />
          {FEATURE_NAME[feature]} 기능은 주최자, 관리자만 사용 가능합니다.
          <br />이 기능을 사용하시려면 주최자에게 권한을 요청해 주세요.
        </>,
        { confirm: '닫기' },
        { confirmButtonColorTheme: 'line' },
      );
      return false;
    },
    [alert, isAllowed, myHostInfo],
  );

  return { isAllowed, ensureAllowed };
};

export default usePersonalInfoPermission;
