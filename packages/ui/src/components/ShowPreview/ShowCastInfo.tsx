import { useId, useRef } from 'react';

import defaultAvatar from './assets/default-avatar.svg';
import defaultAvatarPerson from './assets/default-avatar-person.svg';
import unregisteredBadge from './assets/unregistered.svg';
import Styled from './ShowCastInfo.styles';
import Button from '../Button';

interface ShowCastMember {
  userCode?: string | null;
  roleName?: string | null;
  userNickname: string;
  userImgPath?: string | null;
}

export interface ShowCastTeam {
  name: string;
  members?: ShowCastMember[] | null;
}

interface Props {
  showCastTeams: ShowCastTeam[];
  onClickMember?: (userCode: string) => void;
}

const ShowCastInfo = ({ showCastTeams, onClickMember }: Props) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dialogMessageId = useId();

  const handleMemberClick = (userCode?: string | null) => {
    if (userCode) {
      onClickMember?.(userCode);
    } else {
      dialogRef.current?.showModal();
    }
  };

  return (
    <>
      {showCastTeams.length > 0 ? (
        showCastTeams.map((team, teamIndex) => (
          <Styled.Team key={teamIndex}>
            <Styled.Title>{team.name}</Styled.Title>
            {!!team.members?.length && (
              <Styled.Members>
                {team.members.map((member, memberIndex) => (
                  <li key={memberIndex}>
                    <Styled.Profile
                      type="button"
                      disabled={!onClickMember}
                      onClick={() => handleMemberClick(member.userCode)}
                    >
                      <Styled.Avatar>
                        <img src={defaultAvatar} alt="" />
                        <Styled.AvatarPerson src={defaultAvatarPerson} alt="" />
                        {member.userCode && member.userImgPath && (
                          <Styled.AvatarPhoto
                            style={{
                              backgroundImage: `url(${JSON.stringify(member.userImgPath)})`,
                            }}
                          />
                        )}
                        {!member.userCode && (
                          <Styled.UnregisteredBadge src={unregisteredBadge} alt="미등록 아티스트" />
                        )}
                      </Styled.Avatar>
                      <Styled.ProfileInfo>
                        <Styled.Name>{member.userNickname}</Styled.Name>
                        {member.roleName && <Styled.Role>{member.roleName}</Styled.Role>}
                      </Styled.ProfileInfo>
                    </Styled.Profile>
                  </li>
                ))}
              </Styled.Members>
            )}
          </Styled.Team>
        ))
      ) : (
        <Styled.EmptyState>
          <Styled.EmptyTitle>COMING SOON</Styled.EmptyTitle>
          <Styled.EmptyDescription>조금만 기다려주세요!</Styled.EmptyDescription>
        </Styled.EmptyState>
      )}
      <Styled.UnregisteredDialog ref={dialogRef} aria-labelledby={dialogMessageId}>
        <Styled.DialogMessage id={dialogMessageId}>
          불티에 등록되지 않은 <br />
          아티스트에요.
        </Styled.DialogMessage>
        <Button
          type="button"
          colorTheme="primary"
          size="bold"
          onClick={() => dialogRef.current?.close()}
        >
          확인
        </Button>
      </Styled.UnregisteredDialog>
    </>
  );
};

export default ShowCastInfo;
