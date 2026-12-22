import Styled from './PersonalInfoAccess.styles';

/** 공연일 +30일이 지나 결제·방문자 정보를 보여 주지 않을 때 목록 자리에 둔다(피그마). */
const PersonalInfoExpired = () => (
  <Styled.ExpiredText>
    정보 열람 기간이 지나 정보를 열람할 수 없습니다.{'\n'}운영 대응 등으로 정보가 필요한 경우, 불티
    고객센터로 문의해 주세요.
  </Styled.ExpiredText>
);

export default PersonalInfoExpired;
