import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '../queryKey';
import { PersonalInfoQueryOptions } from './personalInfoQueryOptions';

const useAdminTicketList = (
  showId: number,
  page: number,
  reservationNameOrPhoneNumber: string,
  salesTicketTypeId: string[],
  isUsed?: boolean,
  { unmasked = false, ...options }: PersonalInfoQueryOptions = {},
) =>
  useQuery({
    ...queryKeys.adminTicket.ticketList(
      showId,
      page,
      reservationNameOrPhoneNumber,
      salesTicketTypeId,
      isUsed,
      unmasked,
    ),
    ...options,
  });

export default useAdminTicketList;
