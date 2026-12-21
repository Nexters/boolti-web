import type { ShowPlaylist } from '@boolti/api';
import { CloseIcon } from '@boolti/icon';
import { useEffect, useRef, useState } from 'react';

import Styled from './ShowPlaylist.styles';
import appleIcon from './assets/apple.svg';
import externalIcon from './assets/external.svg';
import genieIcon from './assets/genie.png';
import melonIcon from './assets/melon.png';
import playIcon from './assets/play.svg';
import spotifyIcon from './assets/spotify.svg';
import youtubeIcon from './assets/youtube.svg';

const platforms = [
  { key: 'youtube', name: 'YouTube', icon: youtubeIcon },
  { key: 'spotify', name: 'Spotify', icon: spotifyIcon },
  { key: 'appleMusic', name: 'Apple', icon: appleIcon },
  { key: 'melon', name: 'Melon', icon: melonIcon },
  { key: 'genie', name: 'Genie', icon: genieIcon },
] as const;

const getPlatformLinks = (playlist: ShowPlaylist) =>
  platforms.flatMap((platform) => {
    const url = playlist.links?.[platform.key]?.trim();
    if (!url) return [];

    try {
      const { protocol } = new URL(url);
      return protocol === 'https:' || protocol === 'http:' ? [{ ...platform, url }] : [];
    } catch {
      return [];
    }
  });

type AvailablePlaylist = {
  name: string;
  links: ReturnType<typeof getPlatformLinks>;
};

const ShowPlaylists = ({ playlists }: { playlists: ShowPlaylist[] }) => {
  const availablePlaylists = playlists
    .map((playlist) => ({ name: playlist.name, links: getPlatformLinks(playlist) }))
    .filter(({ links }) => links.length > 0);
  const [selected, setSelected] = useState<AvailablePlaylist | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dragStartY = useRef<number | null>(null);

  useEffect(() => {
    if (!selected) return;

    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [selected]);

  if (!availablePlaylists.length) return null;

  const close = () => dialogRef.current?.close();

  const resetDrag = () => {
    dragStartY.current = null;
    if (dialogRef.current) dialogRef.current.style.transform = '';
  };

  return (
    <Styled.Group>
      <Styled.Title>플레이리스트</Styled.Title>
      <Styled.List>
        {availablePlaylists.map((playlist, index) => (
          <Styled.PlaylistButton
            key={index}
            type="button"
            aria-haspopup="dialog"
            onClick={() => setSelected(playlist)}
          >
            <span>{playlist.name}</span>
            <img src={playIcon} alt="" />
          </Styled.PlaylistButton>
        ))}
      </Styled.List>
      {selected && (
        <Styled.Dialog
          ref={dialogRef}
          aria-label={`${selected.name} 듣기`}
          onClose={() => setSelected(null)}
          onClick={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <Styled.Panel>
            <Styled.Handle
              type="button"
              aria-label="닫기"
              onClick={(event) => {
                if (event.detail === 0) close();
              }}
              onPointerDown={(event) => {
                dragStartY.current = event.clientY;
                event.currentTarget.setPointerCapture(event.pointerId);
              }}
              onPointerMove={(event) => {
                if (dragStartY.current === null || !dialogRef.current) return;
                const offset = Math.max(0, event.clientY - dragStartY.current);
                dialogRef.current.style.transform = `translateY(${offset}px)`;
              }}
              onPointerUp={(event) => {
                if (dragStartY.current === null) return;
                const offset = event.clientY - dragStartY.current;
                resetDrag();
                if (offset > 100 || Math.abs(offset) < 8) close();
              }}
              onPointerCancel={resetDrag}
            />
            <Styled.CloseHeader>
              <Styled.CloseButton type="button" aria-label="닫기" onClick={close}>
                <CloseIcon />
              </Styled.CloseButton>
            </Styled.CloseHeader>
            <Styled.DialogContent>
              <Styled.DialogTitle>
                ‘{selected.name}’을/를
                <br />
                미리 만나보세요!
              </Styled.DialogTitle>
              {selected.links.map(({ key, name, icon, url }) => (
                <Styled.PlatformLink key={key} href={url} target="_blank" rel="noopener noreferrer">
                  <Styled.PlatformLogo>
                    <img src={icon} alt="" />
                  </Styled.PlatformLogo>
                  <span>{name}로 듣기</span>
                  <img src={externalIcon} alt="" />
                </Styled.PlatformLink>
              ))}
            </Styled.DialogContent>
          </Styled.Panel>
        </Styled.Dialog>
      )}
    </Styled.Group>
  );
};

export default ShowPlaylists;
