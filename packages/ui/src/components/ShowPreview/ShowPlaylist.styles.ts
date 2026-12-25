import styled from '@emotion/styled';

import { mq_lg } from '../../systems';
import ShowPreviewStyled from './ShowPreview.styles';

const Group = ShowPreviewStyled.ShowInfoGroup;

const Title = styled(ShowPreviewStyled.ShowInfoTitle)`
  margin-bottom: 12px;
`;

const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const PlaylistButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  min-height: 56px;
  padding: 16px 16px 16px 20px;
  text-align: left;
  border-radius: 4px;
  background-color: ${({ theme }) => theme.palette.mobile.grey.g90};
  color: ${({ theme }) => theme.palette.mobile.grey.g15};
  ${({ theme }) => theme.typo.b3};
  line-height: 24px;
  overflow-wrap: anywhere;
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.palette.mobile.status.link};
    outline-offset: -2px;
  }

  img {
    flex-shrink: 0;
  }
`;

const Dialog = styled.dialog`
  position: fixed;
  inset: auto 0 0;
  margin: 0;
  padding: 0;
  width: 100%;
  max-width: none;
  max-height: 100dvh;
  overflow-y: auto;
  overscroll-behavior: contain;
  border: 0;
  border-radius: 16px 16px 0 0;
  background-color: ${({ theme }) => theme.palette.mobile.grey.g85};

  button:focus-visible,
  a:focus-visible {
    outline: 2px solid ${({ theme }) => theme.palette.mobile.status.link};
    outline-offset: -2px;
  }

  &::backdrop {
    background: rgba(0, 0, 0, 0.65);
  }

  ${mq_lg} {
    inset: 0;
    margin: auto;
    width: 311px;
    max-width: calc(100% - 40px);
    border-radius: 8px;
    box-shadow: 0 8px 12px rgba(0, 0, 0, 0.24);
  }
`;

const Panel = styled.div`
  display: flex;
  flex-direction: column;
`;

const Handle = styled.button`
  width: 100%;
  height: 40px;
  display: flex;
  justify-content: center;
  padding-top: 12px;
  touch-action: none;
  cursor: grab;

  &::before {
    content: '';
    width: 45px;
    height: 4px;
    border-radius: 2px;
    background-color: ${({ theme }) => theme.palette.mobile.grey.g70};
  }

  ${mq_lg} {
    display: none;
  }
`;

const CloseHeader = styled.div`
  display: none;
  ${mq_lg} {
    display: flex;
    justify-content: flex-end;
    padding: 12px 20px;
  }
`;

const CloseButton = styled.button`
  display: flex;
  width: 24px;
  height: 24px;
  color: ${({ theme }) => theme.palette.mobile.grey.g50};
  cursor: pointer;
`;

const DialogContent = styled.div`
  padding: 0 24px 28px;

  ${mq_lg} {
    padding: 0 20px 20px;
  }
`;

const DialogTitle = styled.p`
  display: none;

  ${mq_lg} {
    display: block;
    ${({ theme }) => theme.typo.sh1};
    line-height: 22px;
    color: ${({ theme }) => theme.palette.mobile.grey.g05};
    margin-bottom: 12px;
    overflow-wrap: anywhere;
  }
`;

const PlatformLink = styled.a`
  display: flex;
  align-items: center;
  gap: 8px;
  height: 58px;
  ${({ theme }) => theme.typo.b3};
  line-height: 24px;
  color: ${({ theme }) => theme.palette.mobile.grey.g10};
  cursor: pointer;

  span {
    flex: 1;
  }
`;

const PlatformLogo = styled.div`
  width: 24px;
  height: 24px;
  flex: 0 0 auto;
  border-radius: 50%;
  overflow: hidden;
  background-color: ${({ theme }) => theme.palette.mobile.grey.w};

  img {
    display: block;
    object-fit: cover;
    max-width: 24px;
    max-height: 24px;
  }
`;

export default {
  Group,
  Title,
  List,
  PlaylistButton,
  Dialog,
  Panel,
  Handle,
  CloseHeader,
  CloseButton,
  DialogContent,
  DialogTitle,
  PlatformLink,
  PlatformLogo,
};
