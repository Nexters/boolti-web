import { useEffect, useState, useMemo, useCallback, memo } from 'react';
import {
  queryKeys,
  useAdminSalesTicketList,
  useAdminTicketList,
  useShowDetail,
  useShowEnteranceInfo,
  useShowEnteranceSummary,
  usePreQuestions,
} from '@boolti/api';
import { ClearIcon, SearchIcon } from '@boolti/icon';
import { useParams } from 'react-router-dom';

import EnteranceTable from '~/components/EnteranceTable';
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
import { VisitorInfoSheet } from '~/components/PersonalInfoSheet';

import Styled from './ShowEnterancePage.styles';
import { useDeviceWidth } from '~/hooks/useDeviceWidth';
import { useTheme } from '@emotion/react';
import { BooltiGreyIcon } from '@boolti/icon/src/components/BooltiGreyIcon';
import TicketNameFilter from '~/components/TicketNameFilter';
import { format } from 'date-fns';
import ShowDetailUnauthorized, { PAGE_PERMISSION } from '~/components/ShowDetailUnauthorized';
import { useAtom } from 'jotai';
import { myHostInfoAtom } from '~/components/ShowDetailLayout';
import { ShareBanner } from '~/components/ShareBanner';
import { getPersonalInfoAccess } from '~/utils/personalInfoAccess';

type TicketType = 'ALL' | 'USED' | 'UNUSED';

const ShowEnterancePage = () => {
  const params = useParams<{ showId: string }>();
  const [myHostInfo] = useAtom(myHostInfoAtom);

  const [enteranceTicketType, setEnteranceTicetType] = useState<TicketType>('ALL');
  const [searchText, setSearchText] = useState('');
  const [debouncedSearchText, setDebouncedSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  // 모바일에서 카드를 눌러 연 방문자 정보 바텀시트의 티켓
  const [selectedTicketListId, setSelectedTicketListId] = useState<number | null>(null);

  const showId = Number(params!.showId);
  const { data: show } = useShowDetail(showId);
  // 열람 기간은 서버 값으로 먼저 판단해서, 지났으면 목록을 부르지 않는다.
  const [isAccessPeriodExpiredByServer, setIsAccessPeriodExpiredByServer] = useState(false);
  const isAccessPeriodExpired =
    getPersonalInfoAccess(show?.personalInfoAccessibleUntil).isExpired ||
    isAccessPeriodExpiredByServer;

  const phoneUnmask = usePhoneUnmask({
    showId,
    kind: 'visitors',
    listQueryKey: queryKeys.adminTicket.ticketList._def,
  });

  // 기간이 지난 공연은 집계 API 도 막힐 수 있어서 오류 화면 대신 카드만 뺀다.
  const { data: entranceSummary } = useShowEnteranceSummary(showId, {
    useErrorBoundary: !isAccessPeriodExpired,
  });
  const { data: enteranceInfo } = useShowEnteranceInfo(showId);
  // 사전 질문은 부가 정보라 못 받아도 표는 그대로 보여 준다.
  const { data: preQuestionsData } = usePreQuestions(showId, {
    enabled: !!show && !isAccessPeriodExpired,
    useErrorBoundary: false,
  });
  const preQuestions = useMemo(
    () => [...(preQuestionsData?.preQuestions ?? [])].sort((a, b) => a.sequence - b.sequence),
    [preQuestionsData],
  );
  // 사전 질문이 있는 공연은 켜진 상태로 시작한다(피그마).
  const [isPreQuestionVisible, setIsPreQuestionVisible] = useState(true);

  const useTicketUsedFilter =
    enteranceTicketType === 'ALL' ? undefined : enteranceTicketType === 'USED';

  const { data: salesTicketList = [] } = useAdminSalesTicketList(showId);

  const [selectedTicketId, setSelectedTicketId] = useState<string[]>([]);
  const options = useMemo(
    () =>
      salesTicketList.map((ticket) => ({
        value: ticket.id.toString(),
        label: ticket.ticketName,
      })),
    [salesTicketList],
  );
  const {
    data: ticketList,
    isLoading: isTicketListLoading,
    error: ticketListError,
  } = useAdminTicketList(
    showId,
    currentPage,
    debouncedSearchText,
    selectedTicketId,
    useTicketUsedFilter,
    {
      unmasked: phoneUnmask.isUnmasked,
      enabled: !!show && !isAccessPeriodExpired,
      useErrorBoundary: (error) => !isHandledPersonalInfoError(error),
    },
  );
  usePersonalInfoListError(ticketListError, {
    onUnmaskRequired: phoneUnmask.expire,
    onAccessPeriodExpired: () => setIsAccessPeriodExpiredByServer(true),
  });

  const deviceWidth = useDeviceWidth();
  const theme = useTheme();
  const isMobile = deviceWidth < parseInt(theme.breakpoint.mobile, 10);

  const totalPages = ticketList?.totalPages ?? 0;

  const tickets = useMemo(
    () =>
      (ticketList?.content ?? []).filter(
        ({ usedAt }) => useTicketUsedFilter === undefined || !!usedAt === useTicketUsedFilter,
      ),
    [ticketList, useTicketUsedFilter],
  );

  const selectedTicket = tickets.find(({ id }) => id === selectedTicketListId);

  const onClickReset = useCallback(() => {
    setSelectedTicketId([]);
    setSearchText('');
  }, []);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedSearchText(searchText);
    }, 500);
    return () => clearTimeout(timerId);
  }, [searchText]);

  useEffect(() => {
    setCurrentPage(0);
  }, [selectedTicketId, useTicketUsedFilter, debouncedSearchText]);

  // 목록이 바뀌면 열린 바텀시트를 닫는다.
  useEffect(() => {
    setSelectedTicketListId(null);
  }, [currentPage, selectedTicketId, useTicketUsedFilter, debouncedSearchText]);

  if (!show || !enteranceInfo || !myHostInfo) return null;
  if (!isAccessPeriodExpired && (!entranceSummary || !ticketList)) return null;

  if (!PAGE_PERMISSION['방문자 관리'].includes(myHostInfo.type)) {
    return (
      <ShowDetailUnauthorized
        pageName={'방문자 관리'}
        name={myHostInfo.hostName}
        type={myHostInfo.type}
      />
    );
  }

  const {
    totalTicketCount = 0,
    enteredTicketCount = 0,
    notEnteredTicketCount = 0,
  } = entranceSummary ?? {};
  const { managerCode } = enteranceInfo ?? {};

  const summaryCards = (
    <Styled.SummaryContainer>
      <Styled.Summary colorTheme="white">
        <Styled.SumamryLabel bold>입장 코드 : {managerCode}</Styled.SumamryLabel>
        <Styled.QuestionTextButton
          onClick={() => {
            window.open('https://boolti.notion.site/d83a2f0e0b3f4b83afa7cec5b0a36d45', '_blank');
          }}
        >
          사용 방법
        </Styled.QuestionTextButton>
      </Styled.Summary>
      {entranceSummary && (
        <>
          <Styled.Summary colorTheme="grey">
            <Styled.SumamryLabel>방문 예정자</Styled.SumamryLabel>
            <Styled.SumamryValue>{notEnteredTicketCount}명</Styled.SumamryValue>
          </Styled.Summary>
          <Styled.Summary colorTheme="grey">
            <Styled.SumamryLabel>방문자</Styled.SumamryLabel>
            <Styled.SumamryValue>{enteredTicketCount}명</Styled.SumamryValue>
          </Styled.Summary>
        </>
      )}
    </Styled.SummaryContainer>
  );

  if (isAccessPeriodExpired) {
    return (
      <>
        <Styled.Container>
          {summaryCards}
          <PersonalInfoExpired />
        </Styled.Container>
        <ShareBanner text="PC에서 정보를 한 눈에 확인해 보세요" />
      </>
    );
  }

  return (
    <>
      {phoneUnmask.isUnmasked && !isMobile && (
        <UnmaskTimerWidget
          remainingMs={phoneUnmask.remainingMs}
          isExtending={phoneUnmask.isExtending}
          onExtend={phoneUnmask.extend}
        />
      )}
      {totalTicketCount === 0 ? (
        <Styled.EmptyContainer>
          <BooltiGreyIcon />
          <Styled.EmptyTitle>
            아직 판매한 티켓이 없어요.{'\n'}티켓을 판매하고 방문자 명단을 관리해 보세요.
          </Styled.EmptyTitle>
        </Styled.EmptyContainer>
      ) : (
        <Styled.Container>
          {summaryCards}
          <Styled.EnteranceSummaryContainer>
            <Styled.SummaryButtonContainer>
              <Styled.EnteranceSummaryButton
                onClick={() => {
                  setEnteranceTicetType('ALL');
                  onClickReset();
                }}
                isSelected={enteranceTicketType === 'ALL'}
              >
                전체
              </Styled.EnteranceSummaryButton>
              <Styled.EnteranceSummaryButton
                onClick={() => {
                  setEnteranceTicetType('UNUSED');
                  onClickReset();
                }}
                isSelected={enteranceTicketType === 'UNUSED'}
              >
                {isMobile ? '방문 예정' : '미방문자'} <span>{notEnteredTicketCount}</span>
              </Styled.EnteranceSummaryButton>
              <Styled.EnteranceSummaryButton
                onClick={() => {
                  setEnteranceTicetType('USED');
                  onClickReset();
                }}
                isSelected={enteranceTicketType === 'USED'}
              >
                {isMobile ? '방문' : '방문자'} <span>{enteredTicketCount}</span>
              </Styled.EnteranceSummaryButton>
            </Styled.SummaryButtonContainer>
            <Styled.FilterContainer>
              {!isMobile && preQuestions.length > 0 && (
                <Styled.PreQuestionToggle>
                  <Styled.PreQuestionToggleSwitch
                    type="button"
                    role="switch"
                    aria-checked={isPreQuestionVisible}
                    aria-label="사전 질문 보기"
                    isOn={isPreQuestionVisible}
                    onClick={() => setIsPreQuestionVisible((visible) => !visible)}
                  />
                  사전 질문 보기
                </Styled.PreQuestionToggle>
              )}
              <TicketNameFilter
                selectedValues={selectedTicketId}
                updateSelectValues={setSelectedTicketId}
                options={options}
              />
              <Styled.InputContainer>
                <Styled.Input
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  placeholder={isMobile ? '방문자명, 연락처' : '방문자명, 연락처 검색'}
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
          </Styled.EnteranceSummaryContainer>
          {!isTicketListLoading && (
            <>
              <Styled.TableContainer>
                <EnteranceTable
                  data={tickets}
                  preQuestions={isPreQuestionVisible ? preQuestions : undefined}
                  isEnteredTicket={useTicketUsedFilter}
                  searchText={debouncedSearchText}
                  onClickReset={onClickReset}
                />
              </Styled.TableContainer>
              <MobileCardList
                items={tickets.map((ticket) => ({
                  id: ticket.id,
                  name: ticket.reservation.reservationHolder.name,
                  date: ticket.usedAt,
                  phoneNumber: ticket.reservation.reservationHolder.phoneNumber,
                  ticketName: ticket.salesTicketType.ticketName,
                  type: ticket?.usedAt ? 'NORMAL' : 'DISABLED',
                  status: ticket?.usedAt ? format(ticket.usedAt, 'yyyy.MM.dd HH:mm') : '미방문',
                }))}
                searchText={debouncedSearchText}
                emptyText={useTicketUsedFilter ? '아직 방문자가 없어요.' : '미방문자가 없어요.'}
                onClickReset={onClickReset}
                onClickItem={setSelectedTicketListId}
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
                kind="visitors"
                isUnmasked={phoneUnmask.isUnmasked}
                onUnmask={phoneUnmask.unmask}
              />
            )}
          </Styled.Footer>
        </Styled.Container>
      )}
      {isMobile && selectedTicket && (
        <VisitorInfoSheet
          ticket={selectedTicket}
          preQuestions={preQuestions}
          onClose={() => setSelectedTicketListId(null)}
        />
      )}
      <ShareBanner text="PC에서 정보를 한 눈에 확인해 보세요" />
    </>
  );
};

export default memo(ShowEnterancePage);
