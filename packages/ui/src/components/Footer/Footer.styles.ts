import { mq_lg } from '@boolti/ui';
import styled from '@emotion/styled';

interface LayoutProps {
  stacked: boolean;
}

interface BoldTextProps extends LayoutProps {
  darkMode?: boolean;
}

const Container = styled.footer<LayoutProps>`
  padding: 48px 20px 28px 20px;
  max-width: ${({ theme }) => theme.breakpoint.desktop};

  ${mq_lg} {
    padding: ${({ stacked }) => (stacked ? '48px 20px 28px' : '60px 20px')};
  }
`;

const Content = styled.div<LayoutProps>`
  display: flex;
  justify-content: space-between;
  flex-direction: column;

  ${mq_lg} {
    flex-direction: ${({ stacked }) => (stacked ? 'column' : 'row')};
  }
`;

const TextGroup = styled.div<LayoutProps>`
  display: none;

  ${mq_lg} {
    display: ${({ stacked }) => (stacked ? 'none' : 'block')};
  }
`;

const MobileTextGroup = styled(TextGroup)`
  display: block;
  ${mq_lg} {
    display: ${({ stacked }) => (stacked ? 'block' : 'none')};
  }
`;

const Text = styled.span`
  display: block;
  white-space: pre-line;
  ${({ theme }) => theme.typo.b1};
  color: ${({ theme }) => theme.palette.grey.g50};
`;

const BoldText = styled.span<BoldTextProps>`
  display: block;
  white-space: pre-line;
  margin-bottom: 8px;
  ${({ theme, stacked }) => (stacked ? theme.typo.sh0 : theme.typo.sh1)};
  color: ${({ theme, darkMode }) => (darkMode ? theme.palette.grey.g40 : theme.palette.grey.g70)};
`;

const LinkTextGroup = styled.div<LayoutProps>`
  margin-top: 24px;

  ${mq_lg} {
    margin-top: ${({ stacked }) => (stacked ? '24px' : '32px')};
  }
`;

const Link = styled.a`
  cursor: pointer;
`;

const IconGroup = styled.div<LayoutProps>`
  display: flex;
  margin-top: 32px;

  ${mq_lg} {
    margin-top: ${({ stacked }) => (stacked ? '32px' : '0')};
  }
`;

const IconLink = styled.a`
  cursor: pointer;
  width: 36px;
  height: 36px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 100%;
  background-color: ${({ theme }) => theme.palette.grey.g70};
  color: ${({ theme }) => theme.palette.grey.g00};
  &:not(:last-of-type) {
    margin-right: 8px;
  }
`;

export default {
  Container,
  Content,
  Text,
  Link,
  BoldText,
  TextGroup,
  IconGroup,
  LinkTextGroup,
  IconLink,
  MobileTextGroup,
};
