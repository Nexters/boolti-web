import { lazy, Suspense, useRef, useState, useEffect } from 'react';
import { useSwiper } from 'swiper/react';
import type { ShowPlaylist } from '@boolti/api';
import { showToast, checkIsWebView, TOAST_DURATIONS } from '@boolti/bridge';
import {
  CallIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  MessageIcon,
  TicketIcon,
} from '@boolti/icon';

import Styled from './ShowPreview.styles';
import ShowNoticeHtmlContent from './ShowNoticeHtmlContent';
import ShowPlaylists from './ShowPlaylists';

/** 공연장명을 누른 위치. Summary: 상단 요약, Location: 위치 섹션 */
export type PlaceProfileEntryPoint = 'Summary' | 'Location';

const PreviewMap = lazy(() => import('../PreviewMap'));
const PreviewMapWithProvider = lazy(() => import('../PreviewMap/PreviewMapWithProvider'));

interface Props {
  show: {
    date: string;
    salesStartTime?: string;
    salesEndTime?: string;
    notice: string;
    playlists?: ShowPlaylist[] | null;
    hostName: string;
    placeName: string;
    streetAddress: string;
    detailAddress: string;
    latitude?: number;
    longitude?: number;
    /** 연결된 불티 공연장 ID. 값이 있고 onClickPlaceProfile이 있을 때만 프로필로 이동할 수 있다. */
    concertHallId?: number;
  };
  soldTicketCount?: number;
  isAppWebview?: boolean;
  onClickCallLink?: () => void;
  onClickMessageLink?: () => void;
  onClickCallLinkMobile?: () => void;
  onClickMessageLinkMobile?: () => void;
  onClickViewNotice?: () => void;
  /** 공연장 프로필로 이동. 넘기지 않으면 공연장명은 텍스트로만 노출된다. */
  onClickPlaceProfile?: (concertHallId: number, entryPoint: PlaceProfileEntryPoint) => void;
  /** 지도를 눌러 네이버 지도로 이동할 때 */
  onClickMap?: () => void;
  naverMapClientId?: string;
}

const ShowInfoDetail = ({
  show: {
    date,
    salesStartTime,
    salesEndTime,
    notice,
    playlists,
    hostName,
    latitude,
    longitude,
    placeName,
    streetAddress,
    detailAddress,
    concertHallId,
  },
  soldTicketCount,
  isAppWebview = false,
  onClickCallLink,
  onClickMessageLink,
  onClickCallLinkMobile,
  onClickMessageLinkMobile,
  onClickViewNotice,
  onClickPlaceProfile,
  onClickMap,
  naverMapClientId,
}: Props) => {
  const showNoticeRef = useRef<HTMLDivElement>(null);
  const swiper = useSwiper();

  const nextDay = new Date(date);
  nextDay.setDate(nextDay.getDate() + 1);
  const isEnded = nextDay < new Date();

  const [collapse, setCollapse] = useState(true);
  const [isOverflow, setIsOverflow] = useState(false);

  useEffect(() => {
    if (showNoticeRef.current) {
      setIsOverflow(showNoticeRef.current.scrollHeight > 400);
    }
  }, [notice]);

  useEffect(() => {
    swiper?.update();
  }, [collapse, isOverflow, swiper]);

  const viewMoreClickHandler = () => {
    setCollapse((prev) => !prev);
  };

  return (
    <Styled.ShowInfo>
      {salesStartTime && salesEndTime && (
        <Styled.ShowInfoGroup>
          <Styled.ShowInfoTitleContainer>
            <Styled.ShowInfoTitle>티켓 판매</Styled.ShowInfoTitle>
          </Styled.ShowInfoTitleContainer>
          <Styled.ShowInfoDescription style={{ marginBottom: '0' }}>
            {salesStartTime} - {salesEndTime}
          </Styled.ShowInfoDescription>
          {isEnded && soldTicketCount !== undefined && (
            <Styled.ShowTicketInfoDescription>
              <Styled.TicketIcon>
                <TicketIcon />
              </Styled.TicketIcon>{' '}
              {soldTicketCount}매 판매 완료
            </Styled.ShowTicketInfoDescription>
          )}
        </Styled.ShowInfoGroup>
      )}
      <Styled.ShowInfoGroup style={{ paddingBottom: isOverflow ? '0' : '24px' }}>
        <Styled.ShowInfoTitleContainer>
          <Styled.ShowInfoTitle>내용</Styled.ShowInfoTitle>
        </Styled.ShowInfoTitleContainer>
        <Styled.ShowInfoDescription collapse={isOverflow ? collapse : false} ref={showNoticeRef}>
          <ShowNoticeHtmlContent content={notice} />
        </Styled.ShowInfoDescription>
        {isOverflow && (
          <Styled.ShowInfoMoreButton
            type="button"
            onClick={() => {
              onClickViewNotice?.();
              viewMoreClickHandler();
            }}
          >
            {collapse ? (
              <>
                내용 더 보기 <ChevronDownIcon />
              </>
            ) : (
              <>
                내용 접기 <ChevronUpIcon />
              </>
            )}
          </Styled.ShowInfoMoreButton>
        )}
      </Styled.ShowInfoGroup>
      {playlists && <ShowPlaylists playlists={playlists} />}
      <Styled.ShowInfoGroup>
        <Styled.ShowInfoTitleContainer>
          <Styled.ShowInfoTitle>위치</Styled.ShowInfoTitle>
        </Styled.ShowInfoTitleContainer>
        {concertHallId && onClickPlaceProfile ? (
          <Styled.ShowInfoSubtitleButton
            type="button"
            onClick={() => onClickPlaceProfile(concertHallId, 'Location')}
          >
            {placeName}
            <ChevronRightIcon />
          </Styled.ShowInfoSubtitleButton>
        ) : (
          <Styled.ShowInfoSubtitle>{placeName}</Styled.ShowInfoSubtitle>
        )}
        <Styled.ShowInfoDescription>
          <Styled.ShowInfoDescriptionText>
            {`${streetAddress} / ${detailAddress} ・ `}
            <Styled.ShowInfoDescriptionButton
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(`${streetAddress} ${detailAddress}`);
                if (checkIsWebView()) {
                  showToast({ message: '주소를 복사했어요.', duration: TOAST_DURATIONS.SHORT });
                } else {
                  alert('공연장 주소가 복사되었어요');
                }
              }}
            >
              복사
            </Styled.ShowInfoDescriptionButton>
          </Styled.ShowInfoDescriptionText>
        </Styled.ShowInfoDescription>
        {latitude && longitude && (
          <Suspense fallback={null}>
            {naverMapClientId ? (
              <PreviewMapWithProvider
                latitude={latitude}
                longitude={longitude}
                name={placeName}
                isAppWebview={isAppWebview}
                ncpKeyId={naverMapClientId}
                onClickMap={onClickMap}
              />
            ) : (
              <PreviewMap
                latitude={latitude}
                longitude={longitude}
                name={placeName}
                isAppWebview={isAppWebview}
                onClickMap={onClickMap}
              />
            )}
          </Suspense>
        )}
      </Styled.ShowInfoGroup>
      <Styled.ShowInfoGroup>
        <Styled.ShowInfoTitleContainer>
          <Styled.ShowInfoTitle>주최</Styled.ShowInfoTitle>
        </Styled.ShowInfoTitleContainer>
        <Styled.ShowHost>
          <Styled.ShowHostName>{hostName}</Styled.ShowHostName>
          <Styled.ShowHostLink>
            <a onClick={onClickCallLink}>
              <CallIcon />
            </a>
            <a onClick={onClickMessageLink}>
              <MessageIcon />
            </a>
          </Styled.ShowHostLink>
          <Styled.ShowHostLinkMobile>
            <a onClick={onClickCallLinkMobile}>
              <CallIcon />
            </a>
            <a onClick={onClickMessageLinkMobile}>
              <MessageIcon />
            </a>
          </Styled.ShowHostLinkMobile>
        </Styled.ShowHost>
      </Styled.ShowInfoGroup>
    </Styled.ShowInfo>
  );
};

export default ShowInfoDetail;
