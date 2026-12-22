import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '../queryKey';
import { TicketStatus, TicketType } from '../types';
import { PersonalInfoQueryOptions } from './personalInfoQueryOptions';

const useShowReservationWithTickets = (
  showId: number,
  page: number,
  ticketType: TicketType | undefined = undefined,
  paymentManagementStatus: TicketStatus | undefined = undefined,
  reservationNameOrPhoneNumber: string | undefined = undefined,
  { unmasked = false, ...options }: PersonalInfoQueryOptions = {},
) =>
  useQuery({
    ...queryKeys.show.reservationWithTickets(
      showId,
      page,
      ticketType,
      paymentManagementStatus,
      reservationNameOrPhoneNumber,
      unmasked,
    ),
    ...options,
  });

export default useShowReservationWithTickets;
