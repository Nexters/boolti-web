import styled from '@emotion/styled';
import type { ImgHTMLAttributes } from 'react';
import { mq_lg } from '../../systems';

interface ShowInfoDescriptionProps {
  collapse?: boolean;
  isOverflow?: boolean;
}

interface ShowImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  fetchpriority?: 'high' | 'low' | 'auto';
}

const ShowPreview = styled.div`
  width: 100%;
  background-color: ${({ theme }) => theme.palette.mobile.grey.g95};
`;

const ShowPreviewHeader = styled.div`
  padding: 0 38px;
  padding-top: 16px;
  padding-bottom: 24px;
  display: flex;
  flex-direction: column;
  background: ${({ theme }) => theme.palette.mobile.grey.g90};
  border-bottom-left-radius: 20px;
  border-bottom-right-radius: 20px;

  --swiper-pagination-bullet-horizontal-gap: 3px;
  ${mq_lg} {
    --swiper-pagination-bullet-horizontal-gap: 4px;
  }

  .swiper-pagination-bullet {
    width: 5px;
    height: 5px;
    ${mq_lg} {
      width: 7px;
      height: 7px;
    }
    opacity: 0.5;
    background-color: ${({ theme }) => theme.palette.mobile.grey.w};
  }

  .swiper-pagination {
    bottom: 12px;
    ${mq_lg} {
      bottom: 16px;
    }
  }

  .swiper-pagination-bullet-active {
    opacity: 1;
  }

  .swiper-slide {
    display: flex;
    justify-content: center;

    &::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: 8px;
      background: linear-gradient(to top, rgba(9, 10, 11, 0.5), transparent 20%);
      pointer-events: none;
    }
  }
`;

const ShowPreviewNavbar = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 22px 20px 10px;
  background-color: ${({ theme }) => theme.palette.mobile.grey.g90};
`;

const LogoLink = styled.a`
  display: flex;
  align-items: center;
  cursor: ${({ href }) => (href ? 'pointer' : 'default')};

  svg {
    width: 53px;
    height: 24px;
  }
`;

const ShareButton = styled.button`
  width: 24px;
  height: 24px;
  cursor: pointer;
  position: relative;

  &:disabled {
    cursor: default;
  }

  svg {
    pointer-events: none;
  }
`;

const ShareDropdownMenu = styled.div<{ open: boolean }>`
  visibility: ${({ open }) => (open ? 'visible' : 'hidden')};
  opacity: ${({ open }) => (open ? 1 : 0)};
  position: absolute;
  top: 54px;
  right: 16px;
  width: 164px;
  background-color: ${({ theme }) => theme.palette.mobile.grey.g85};
  border-radius: 6px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  z-index: 10;
  display: flex;
  flex-direction: column;
  box-shadow: 0 8px 14px 0 #8b8b8b26;
`;

const ShareDropdownItem = styled.button`
  width: 100%;
  padding: 7px 12px;
  text-align: left;
  ${({ theme }) => theme.typo.b1};
  color: ${({ theme }) => theme.palette.mobile.grey.g10};
  border: none;
  cursor: pointer;
`;

const ShowImage = styled.img<ShowImageProps>`
  width: 100%;
  height: auto;
  aspect-ratio: 299 / 419;
  object-fit: cover;
  border: 1px solid ${({ theme }) => theme.palette.mobile.grey.g80};
  border-radius: 8px;
`;

const ShowName = styled.h2`
  ${({ theme }) => theme.typo.point.p3};
  color: ${({ theme }) => theme.palette.mobile.grey.g05};
  margin-top: 24px;
  margin-bottom: 12px;
`;

const ShowHeaderInfoList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const ShowHeaderInfoItem = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  ${({ theme }) => theme.typo.b3};
  color: ${({ theme }) => theme.palette.mobile.grey.g30};
  line-height: 24px;
  flex-wrap: wrap;
`;

/** 공연장 프로필이 연결된 경우의 헤더 공연장명. 아이콘·이름·화살표 전체가 터치 영역이다. */
const ShowHeaderPlaceButton = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  ${({ theme }) => theme.typo.b3};
  color: ${({ theme }) => theme.palette.mobile.grey.g30};
  line-height: 24px;
  text-align: left;
  cursor: pointer;
  transition: opacity 0.2s;

  &:active {
    opacity: 0.7;
  }

  svg {
    flex-shrink: 0;
  }
`;

const ShowPreviewContent = styled.div`
  padding: 20px 20px 0;
  position: relative;
`;

const ShowPreviewTicketPeriod = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 80px;
  background-color: ${({ theme }) => theme.palette.mobile.grey.g70};
  border-radius: 8px;
  position: relative;

  &::before,
  &::after {
    content: '';
    position: absolute;
    width: 20px;
    height: 20px;
    border-radius: 20px;
    background-color: ${({ theme }) => theme.palette.mobile.grey.g95};
  }

  &::before {
    top: 30px;
    left: -10px;
  }

  &::after {
    top: 30px;
    right: -10px;
  }
`;

const ShowPreviewTicketPeriodInfo = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 12px 0;
`;

const ShowPreviewTicketPeriodTitle = styled.h3`
  ${({ theme }) => theme.typo.sh1};
  color: ${({ theme }) => theme.palette.mobile.grey.g15};
  display: flex;
  align-items: center;
  gap: 12px;

  &::before,
  &::after {
    content: '';
    width: 5px;
    height: 5px;
    background-color: ${({ theme }) => theme.palette.mobile.grey.g30};
    border-radius: 5px;
  }
`;

const ShowPreviewTicketPeriodText = styled.p`
  ${({ theme }) => theme.typo.sh1};
  color: ${({ theme }) => theme.palette.mobile.grey.g30};
`;

const ShowInfo = styled.div`
  padding: 8px 0 0;
`;

const ShowInfoGroup = styled.div`
  padding: 24px 0;
  border-bottom: 1px solid ${({ theme }) => theme.palette.mobile.grey.g85};

  &:last-of-type {
    border-bottom: none;
    padding-bottom: 32px;
  }
`;

const ShowInfoTitleContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;

  &:not(:last-child) {
    margin-bottom: 12px;
  }
`;

const ShowInfoTitle = styled.h3`
  ${({ theme }) => theme.typo.sh2};
  color: ${({ theme }) => theme.palette.mobile.grey.g10};
`;

const ShowInfoMoreButton = styled.button`
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  padding: 10px 0 24px;
  text-align: center;
  ${({ theme }) => theme.typo.sh1};
  color: ${({ theme }) => theme.palette.mobile.grey.g10};
  cursor: pointer;
`;

const ShowInfoSubtitle = styled.h4`
  ${({ theme }) => theme.typo.b3};
  color: ${({ theme }) => theme.palette.mobile.grey.g10};
  margin-bottom: 4px;
`;

/** 공연장 프로필이 연결된 경우의 공연장명. 이름과 화살표 전체가 터치 영역이다. */
const ShowInfoSubtitleButton = styled.button`
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 4px;
  ${({ theme }) => theme.typo.b3};
  color: ${({ theme }) => theme.palette.mobile.grey.g10};
  text-align: left;
  cursor: pointer;
  transition: opacity 0.2s;

  &:active {
    opacity: 0.7;
  }

  svg {
    flex-shrink: 0;
  }
`;

const ShowInfoDescription = styled.div<ShowInfoDescriptionProps>`
  ${({ theme }) => theme.typo.b3};
  line-height: 24px;
  color: ${({ theme }) => theme.palette.mobile.grey.g30};
  overflow-wrap: break-word;
  word-break: break-word;
  display: flex;
  align-items: center;
  position: relative;

  &:not(:last-child) {
    margin-bottom: 12px;
  }

  ${({ collapse }) =>
    collapse &&
    `
      display: block;
      overflow: hidden;
      height: 100%;
      max-height: 300px;

      &::after {
        content: '';
        position: absolute;
        width: 100%;
        height: 40px;
        bottom: 0;
        left: 0;
        background: linear-gradient(180deg, rgba(9, 10, 11, 0) 0%, #090A0B 100%);
      }
    `}
`;

const ShowInfoDescriptionText = styled.p`
  ${({ theme }) => theme.typo.b3};
  line-height: 24px;
  color: ${({ theme }) => theme.palette.mobile.grey.g30};
  overflow-wrap: break-word;
  word-break: break-word;
`;

const ShowInfoDescriptionButton = styled.button`
  display: inline;
  ${({ theme }) => theme.typo.b3};
  color: ${({ theme }) => theme.palette.mobile.status.link};
  cursor: pointer;
  white-space: nowrap;
`;

const ShowTicketInfoDescription = styled.div`
  ${({ theme }) => theme.typo.b3};
  color: ${({ theme }) => theme.palette.mobile.grey.g30};
  overflow-wrap: break-word;
  word-break: break-word;
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
`;

const TicketIcon = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const ShowInfoDescriptionBadge = styled.div`
  display: inline-flex;
  align-items: center;
  border: 1px solid ${({ theme }) => theme.palette.mobile.grey.g50};
  ${({ theme }) => theme.typo.c1};
  color: ${({ theme }) => theme.palette.mobile.grey.g30};
  padding: 0 8px;
  height: 24px;
  border-radius: 999px;
`;

const ShowInfoBox = styled.div`
  height: 56px;
  padding: 0 20px;
  border-radius: 8px;
  ${({ theme }) => theme.typo.b3};
  background-color: ${({ theme }) => theme.palette.mobile.grey.g85};
  color: ${({ theme }) => theme.palette.mobile.grey.g30};
  display: flex;
  align-items: center;
`;

const ShowHost = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: ${({ theme }) => theme.palette.mobile.grey.g30};
`;

const ShowHostName = styled.span`
  ${({ theme }) => theme.typo.b3};
  line-height: 24px;
`;

const ShowHostLink = styled.div`
  display: none;

  ${mq_lg} {
    display: flex;
    align-items: center;
    gap: 20px;
  }

  a {
    cursor: pointer;
  }
`;

const ShowHostLinkMobile = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;

  ${mq_lg} {
    display: none;
  }

  a {
    cursor: pointer;
  }
`;

export default {
  ShowPreview,
  ShowPreviewHeader,
  ShowPreviewNavbar,
  LogoLink,
  ShareButton,
  ShareDropdownMenu,
  ShareDropdownItem,
  ShowImage,
  ShowName,
  ShowHeaderInfoList,
  ShowHeaderInfoItem,
  ShowHeaderPlaceButton,
  ShowPreviewContent,
  ShowPreviewTicketPeriod,
  ShowPreviewTicketPeriodInfo,
  ShowPreviewTicketPeriodTitle,
  ShowPreviewTicketPeriodText,
  ShowInfo,
  ShowInfoGroup,
  ShowInfoTitleContainer,
  ShowInfoTitle,
  ShowInfoMoreButton,
  ShowInfoSubtitle,
  ShowInfoSubtitleButton,
  ShowInfoDescription,
  ShowInfoDescriptionText,
  ShowInfoDescriptionButton,
  ShowTicketInfoDescription,
  TicketIcon,
  ShowInfoDescriptionBadge,
  ShowInfoBox,
  ShowHost,
  ShowHostName,
  ShowHostLink,
  ShowHostLinkMobile,
};
