import styled from '@emotion/styled';

import { mq_lg } from '../../systems';
import defaultAvatarMask from './assets/default-avatar-mask.svg';

const Team = styled.section`
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 32px 0;

  &:not(:last-of-type) {
    border-bottom: 1px solid ${({ theme }) => theme.palette.mobile.grey.g85};
  }
`;

const Title = styled.h3`
  ${({ theme }) => theme.typo.sh2};
  color: ${({ theme }) => theme.palette.mobile.grey.g10};
`;

const Members = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px 16px;

  > li:only-child {
    grid-column: 1 / -1;
  }
`;

const Profile = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-width: 0;
  text-align: left;
  cursor: pointer;

  &:disabled {
    cursor: default;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.palette.mobile.status.link};
    outline-offset: 2px;
  }
`;

const Avatar = styled.span`
  position: relative;
  flex: 0 0 46px;
  width: 46px;
  height: 46px;
`;

const AvatarPerson = styled.img`
  position: absolute;
  top: 26.25%;
  left: 10%;
  mask-image: url(${defaultAvatarMask});
  mask-repeat: no-repeat;
  mask-position: -3.943px -11.418px;
  mask-size: 44.686px 44.686px;
`;

const AvatarPhoto = styled.span`
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background-position: center;
  background-repeat: no-repeat;
  background-size: cover;
`;

const UnregisteredBadge = styled.img`
  position: absolute;
  right: 0;
  bottom: 0;
`;

const ProfileInfo = styled.span`
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
`;

const Name = styled.span`
  ${({ theme }) => theme.typo.b3};
  line-height: 24px;
  color: ${({ theme }) => theme.palette.mobile.grey.g10};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const Role = styled.span`
  ${({ theme }) => theme.typo.b1};
  color: ${({ theme }) => theme.palette.mobile.grey.g50};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  height: 290px;
`;

const EmptyTitle = styled.h3`
  ${({ theme }) => theme.typo.point.p2};
  color: ${({ theme }) => theme.palette.mobile.grey.g20};
`;

const EmptyDescription = styled.p`
  ${({ theme }) => theme.typo.b3};
  line-height: 24px;
  color: ${({ theme }) => theme.palette.mobile.grey.g30};
`;

const UnregisteredDialog = styled.dialog`
  position: fixed;
  inset: 0;
  margin: auto;
  box-sizing: border-box;
  width: 264px;
  max-width: calc(100% - 40px);
  border: 0;
  border-radius: 8px;
  padding: 32px 20px 20px;
  background-color: ${({ theme }) => theme.palette.mobile.grey.g85};

  &[open] {
    display: flex;
    flex-direction: column;
    gap: 24px;
  }

  &:not([open]) {
    display: none;
  }

  &::backdrop {
    background: rgba(0, 0, 0, 0.65);
  }

  button {
    color: ${({ theme }) => theme.palette.grey.w};
  }

  button:focus-visible {
    outline: 2px solid ${({ theme }) => theme.palette.mobile.status.link};
    outline-offset: 2px;
  }

  ${mq_lg} {
    width: 451px;
    padding: 32px;
    box-shadow: 0 8px 12px rgba(0, 0, 0, 0.24);

    &[open] {
      gap: 32px;
      align-items: flex-end;
    }
  }
`;

const DialogMessage = styled.p`
  ${({ theme }) => theme.typo.b3};
  line-height: 24px;
  color: ${({ theme }) => theme.palette.mobile.grey.g15};
  text-align: center;
  word-break: keep-all;
  width: 100%;

  ${mq_lg} {
    text-align: left;

    br {
      display: none;
    }
  }
`;

export default {
  Team,
  Title,
  Members,
  Profile,
  Avatar,
  AvatarPerson,
  AvatarPhoto,
  UnregisteredBadge,
  ProfileInfo,
  Name,
  Role,
  EmptyState,
  EmptyTitle,
  EmptyDescription,
  UnregisteredDialog,
  DialogMessage,
};
