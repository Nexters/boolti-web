import {
  queryKeys,
  TicketStatus,
  useAdminReservationSummaryV2,
  useShowDetail,
  useShowReservationWithTickets,
} from '@boolti/api';
import { ClearIcon, SearchIcon } from '@boolti/icon';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

import MobileCardList from '~/components/MobileCardList';
import {
  isHandledPersonalInfoError,
  PersonalInfoActions,
  PersonalInfoExpired,
  UnmaskTimerWidget,
  usePersonalInfoListError,
  usePhoneUnmask,
} from '~/components/PersonalInfoAccess';
import Pagination from '~/components/Pagination';
import { PaymentInfoSheet } from '~/components/PersonalInfoSheet';
import ReservationTable from '~/components/ReservationTable';
import TicketTypeSelect from '~/components/TicketTypeSelect';

import Styled from './ShowReservationPage.styles';
import { useDeviceWidth } from '~/hooks/useDeviceWidth';
import { useTheme } from '@emotion/react';
import { BooltiGreyIcon } from '@boolti/icon/src/components/BooltiGreyIcon';
import { myHostInfoAtom } from '~/components/ShowDetailLayout';
import { useAtom } from 'jotai';
import ShowDetailUnauthorized, { PAGE_PERMISSION } from '~/components/ShowDetailUnauthorized';
import { ShareBanner } from '~/components/ShareBanner';
import { getPersonalInfoAccess } from '~/utils/personalInfoAccess';

const emptyLabel: Record<TicketStatus, string> = {
  COMPLETE: '결제 완료된 티켓이 없어요.',
  WAIT: '결제 대기 중인 티켓이 없어요.',
  CANCEL: '결제 취소된 티켓이 없어요.',
};

const ShowReservationPage = () => {
  const params = useParams<{ showId: string }>();
  const [myHostInfo] = useAtom(myHostInfoAtom);

  const [selectedTicketType, setSelectedTicketType] = useState<
    React.ComponentProps<typeof TicketTypeSelect>['value']
  >({ value: 'ALL', label: '티켓 전체' });
  const [selectedTicketStatus, setSelectedTicketStatus] = useState<TicketStatus>('COMPLETE');
  const [searchText, setSearchText] = useState('');
  const [debouncedSearchText, setDebouncedSearchText] = useState('');

  const showId = Number(params!.showId);
  const [currentPage, setCurrentPage] = useState(0);
  // 모바일에서 카드를 눌러 연 결제 정보 바텀시트의 주문(csReservationId)
  const [selectedReservationId, setSelectedReservationId] = useState<number | null>(null);

  const deviceWidth = useDeviceWidth();
  const theme = useTheme();
  const isMobile = deviceWidth < parseInt(theme.breakpoint.mobile, 10);

  const { data: show } = useShowDetail(showId);
  // 열람 기간은 서버 값으로 먼저 판단해서, 지났으면 목록을 부르지 않는다.
  const [isAccessPeriodExpiredByServer, setIsAccessPeriodExpiredByServer] = useState(false);
  const isAccessPeriodExpired =
    getPersonalInfoAccess(show?.personalInfoAccessibleUntil).isExpired ||
    isAccessPeriodExpiredByServer;

  const phoneUnmask = usePhoneUnmask({
    showId,
    kind: 'payments',
    listQueryKey: queryKeys.show.reservationWithTickets._def,
  });

  // 기간이 지난 공연은 집계 API 도 막힐 수 있어서 오류 화면 대신 카드만 뺀다.
  const { data: reservationSummary } = useAdminReservationSummaryV2(showId, {
    useErrorBoundary: !isAccessPeriodExpired,
  });
  const {
    data: reservationData,
    isLoading: isReservationPagesLoading,
    error: reservationError,
  } = useShowReservationWithTickets(
    showId,
    currentPage,
    selectedTicketType.value === 'ALL' ? undefined : selectedTicketType.value,
    selectedTicketStatus,
    debouncedSearchText,
    {
      unmasked: phoneUnmask.isUnmasked,
      enabled: !!show && !isAccessPeriodExpired,
      useErrorBoundary: (error) => !isHandledPersonalInfoError(error),
    },
  );
  usePersonalInfoListError(reservationError, {
    onUnmaskRequired: phoneUnmask.expire,
    onAccessPeriodExpired: () => setIsAccessPeriodExpiredByServer(true),
  });
  const totalPages = reservationData?.totalPages ?? 0;
  const reservations = (reservationData?.content ?? []).filter(
    ({ paymentManagementStatus, salesTicketType }) =>
      paymentManagementStatus === selectedTicketStatus &&
      (selectedTicketType.value === 'ALL' ||
        salesTicketType?.ticketType === selectedTicketType.value),
  );

  const selectedReservation = reservations.find(
    ({ csReservationId }) => csReservationId === selectedReservationId,
  );

  const onClickReset = () => {
    setSelectedTicketType({ value: 'ALL', label: '티켓 전체' });
    setSearchText('');
  };

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedSearchText(searchText);
    }, 500);
    return () => clearTimeout(timerId);
  }, [searchText]);

  useEffect(() => {
    setCurrentPage(0);
  }, [selectedTicketType, selectedTicketStatus, debouncedSearchText]);

  // 목록이 바뀌면 열린 바텀시트를 닫는다.
  useEffect(() => {
    setSelectedReservationId(null);
  }, [currentPage, selectedTicketType, selectedTicketStatus, debouncedSearchText]);

  if (!show || !myHostInfo) return null;
  if (!reservationSummary && !isAccessPeriodExpired) return null;

  if (!PAGE_PERMISSION['결제 관리'].includes(myHostInfo.type)) {
    return (
      <ShowDetailUnauthorized
        pageName={'결제 관리'}
        name={myHostInfo.hostName}
        type={myHostInfo.type}
      />
    );
  }

  if (isAccessPeriodExpired) {
    return (
      <>
        <Styled.Container>
          {reservationSummary && (
            <Styled.TicketSummaryContainer>
              <Styled.TicketSummary colorTheme="grey">
                <Styled.TicketSumamryLabel>결제 건수</Styled.TicketSumamryLabel>
                <Styled.TicketSumamryValue>
                  {reservationSummary.totalReservationCount}건
                </Styled.TicketSumamryValue>
              </Styled.TicketSummary>
              <Styled.TicketSummary colorTheme="grey">
                <Styled.TicketSumamryLabel>발권 티켓</Styled.TicketSumamryLabel>
                <Styled.TicketSumamryValue>
                  {reservationSummary.totalReservedTicketCount}매
                </Styled.TicketSumamryValue>
              </Styled.TicketSummary>
              <Styled.TicketSummary colorTheme="red">
                <Styled.TicketSumamryLabel>결제 금액</Styled.TicketSumamryLabel>
                <Styled.TicketSumamryValue>
                  {reservationSummary.totalPaymentAmount.toLocaleString()}원
                </Styled.TicketSumamryValue>
              </Styled.TicketSummary>
            </Styled.TicketSummaryContainer>
          )}
          <PersonalInfoExpired />
        </Styled.Container>
        <ShareBanner text="PC에서 정보를 한 눈에 확인해 보세요" />
      </>
    );
  }

  if (!reservationSummary) return null;

  const {
    totalPaymentAmount,
    totalReservationCount,
    totalReservedTicketCount,
    waitedReservationCount,
    completedReservationCount,
    cancelledReservationCount,
  } = reservationSummary;

  return (
    <>
      {phoneUnmask.isUnmasked && !isMobile && (
        <UnmaskTimerWidget
          remainingMs={phoneUnmask.remainingMs}
          isExtending={phoneUnmask.isExtending}
          onExtend={phoneUnmask.extend}
        />
      )}
      {totalReservationCount === 0 ? (
        <Styled.EmptyContainer>
          <BooltiGreyIcon />
          <Styled.EmptyTitle>
            아직 판매한 티켓이 없어요.{'\n'}
            티켓을 판매하고 방문자 명단을 관리해 보세요.
          </Styled.EmptyTitle>
        </Styled.EmptyContainer>
      ) : (
        <Styled.Container>
          <Styled.TicketSummaryContainer>
            <Styled.TicketSummary colorTheme="grey">
              <Styled.TicketSumamryLabel>결제 건수</Styled.TicketSumamryLabel>
              <Styled.TicketSumamryValue>{totalReservationCount}건</Styled.TicketSumamryValue>
            </Styled.TicketSummary>
            <Styled.TicketSummary colorTheme="grey">
              <Styled.TicketSumamryLabel>발권 티켓</Styled.TicketSumamryLabel>
              <Styled.TicketSumamryValue>{totalReservedTicketCount}매</Styled.TicketSumamryValue>
            </Styled.TicketSummary>
            <Styled.TicketSummary colorTheme="red">
              <Styled.TicketSumamryLabel>결제 금액</Styled.TicketSumamryLabel>
              <Styled.TicketSumamryValue>
                {totalPaymentAmount.toLocaleString()}원
              </Styled.TicketSumamryValue>
            </Styled.TicketSummary>
          </Styled.TicketSummaryContainer>
          <Styled.TicketReservationSummaryContainer>
            <Styled.TicketReservationSummaryButtonContainer>
              <Styled.TicketReservationSummaryButton
                onClick={() => {
                  setSelectedTicketStatus('COMPLETE');
                  onClickReset();
                }}
                isSelected={selectedTicketStatus === 'COMPLETE'}
              >
                {isMobile ? '완료' : '결제 완료'} <span>{completedReservationCount}</span>
              </Styled.TicketReservationSummaryButton>
              <Styled.TicketReservationSummaryButton
                onClick={() => {
                  setSelectedTicketStatus('WAIT');
                  onClickReset();
                }}
                isSelected={selectedTicketStatus === 'WAIT'}
              >
                {isMobile ? '대기' : '결제 대기'} <span>{waitedReservationCount}</span>
              </Styled.TicketReservationSummaryButton>
              <Styled.TicketReservationSummaryButton
                onClick={() => {
                  setSelectedTicketStatus('CANCEL');
                  onClickReset();
                }}
                isSelected={selectedTicketStatus === 'CANCEL'}
              >
                {isMobile ? '취소' : '결제 취소'} <span>{cancelledReservationCount}</span>
              </Styled.TicketReservationSummaryButton>
            </Styled.TicketReservationSummaryButtonContainer>
            <Styled.FilterContainer>
              <TicketTypeSelect
                value={selectedTicketType}
                onChange={(value) => setSelectedTicketType(value)}
              />
              <Styled.InputContainer>
                <Styled.Input
                  value={searchText}
                  onChange={(event) => {
                    setSearchText(event.target.value);
                  }}
                  placeholder={isMobile ? '결제자명, 연락처' : '결제자명, 연락처 검색'}
                />
                <Styled.ButtonContainer>
                  {searchText !== '' && (
                    <Styled.InputButton onClick={() => setSearchText('')}>
                      <ClearIcon />
                    </Styled.InputButton>
                  )}
                  <Styled.InputButton>
                    <SearchIcon />
                  </Styled.InputButton>
                </Styled.ButtonContainer>
              </Styled.InputContainer>
            </Styled.FilterContainer>
          </Styled.TicketReservationSummaryContainer>
          {!isReservationPagesLoading && (
            <>
              <Styled.TableContainer>
                <ReservationTable
                  data={reservations}
                  selectedTicketStatus={selectedTicketStatus}
                  searchText={debouncedSearchText}
                  onClickReset={onClickReset}
                  emptyText={emptyLabel[selectedTicketStatus]}
                />
              </Styled.TableContainer>
              <MobileCardList
                items={reservations.map((reservation) => ({
                  id: reservation.csReservationId,
                  name: reservation.paymentInfo?.payerName ?? '',
                  phoneNumber: reservation.paymentInfo?.payerPhoneNumber ?? '',
                  ticketName: reservation.salesTicketType?.ticketName ?? '',
                  count: reservation.tickets.length,
                  type: reservation.cancelInfo
                    ? 'LINE_THROUGH'
                    : !!reservation.gift && !reservation.gift.done
                      ? 'DISABLED'
                      : 'NORMAL',
                  status:
                    !!reservation.gift && !reservation.gift.done
                      ? '선물 미등록'
                      : `${reservation.salesTicketType?.price.toLocaleString()}원`,
                }))}
                searchText={debouncedSearchText}
                emptyText={emptyLabel[selectedTicketStatus]}
                onClickReset={onClickReset}
                onClickItem={setSelectedReservationId}
              />
            </>
          )}
          <Styled.Footer>
            {totalPages > 1 && (
              <Pagination
                totalPages={totalPages}
                currentPage={currentPage}
                onClickPage={setCurrentPage}
              />
            )}
            {!isMobile && (
              <PersonalInfoActions
                showId={showId}
                kind="payments"
                isUnmasked={phoneUnmask.isUnmasked}
                onUnmask={phoneUnmask.unmask}
              />
            )}
          </Styled.Footer>
        </Styled.Container>
      )}
      {isMobile && selectedReservation && (
        <PaymentInfoSheet
          reservation={selectedReservation}
          status={selectedTicketStatus}
          onClose={() => setSelectedReservationId(null)}
        />
      )}
      <ShareBanner text="PC에서 정보를 한 눈에 확인해 보세요" />
    </>
  );
};

export default ShowReservationPage;
