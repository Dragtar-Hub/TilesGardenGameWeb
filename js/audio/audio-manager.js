"use strict";

const ASSETS_ROOT = new URL("../../assets/", import.meta.url);

function assetUrl(relPath) {
  return new URL(relPath, ASSETS_ROOT).href;
}

const SFX_PATHS = Object.freeze({
  click: assetUrl("audio/sfx/sfx_ui_click.wav"),
  pickup: assetUrl("audio/sfx/sfx_tile_pickup.wav"),
  place: assetUrl("audio/sfx/sfx_tile_place.wav"),
  rotate: assetUrl("audio/sfx/sfx_tile_rotate.wav"),
  invalid: assetUrl("audio/sfx/sfx_tile_invalid.wav"),
  success: assetUrl("audio/sfx/sfx_harvest_success.wav"),
  error: assetUrl("audio/sfx/sfx_check_error.wav"),
  loan: assetUrl("audio/sfx/sfx_loan_null_pair_1.wav"),
  loanReturn: assetUrl("audio/sfx/sfx_loan_return.wav"),
  hint: assetUrl("audio/sfx/sfx_hint_hologram.wav"),
  reset: assetUrl("audio/sfx/sfx_board_reset.wav"),
  dialogue: assetUrl("audio/sfx/sfx_dialogue_kiwi.wav"),
  next: assetUrl("audio/sfx/sfx_next_level_1.wav"),
  toggle: assetUrl("audio/sfx/sfx_audio_toggle.wav")
});

const BGM_PATHS = Object.freeze({
  menu: assetUrl("audio/bgm/bgm_main_menu.wav"),
  spring: assetUrl("audio/bgm/bgm_spring.wav"),
  sakura: assetUrl("audio/bgm/bgm_sakura.wav"),
  autumn: assetUrl("audio/bgm/bgm_autumn.wav"),
  burrow: assetUrl("audio/bgm/bgm_burrow.wav"),
  winter: assetUrl("audio/bgm/bgm_winter.wav"),
  celestial: assetUrl("audio/bgm/bgm_celestial.wav"),
  endless_twilight: assetUrl("audio/bgm/bgm_endless_twilight.wav")
});

export function createAudioManager() {
  let muted = false;
  let currentBgmKey = "";
  let bgmPlayer = null;
  const sfxCache = new Map();

  function safePlay(audioEl) {
    if (!audioEl || muted) {
      return;
    }
    try {
      const promise = audioEl.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(() => {});
      }
    } catch {
      // Autoplay blocked before gesture; fail silently
    }
  }

  function playSfx(key) {
    if (muted) {
      return;
    }
    const path = SFX_PATHS[key];
    if (!path) {
      return;
    }
    try {
      let player = sfxCache.get(path);
      if (!player) {
        player = new Audio(path);
        player.volume = 0.45;
        sfxCache.set(path, player);
      }
      player.currentTime = 0;
      safePlay(player);
    } catch {
      // Ignore audio decode errors in unsupported environments
    }
  }

  function playBgm(key) {
    const targetKey = Object.hasOwn(BGM_PATHS, key) ? key : "menu";
    if (currentBgmKey === targetKey && bgmPlayer) {
      if (!muted && bgmPlayer.paused) {
        safePlay(bgmPlayer);
      }
      return;
    }

    currentBgmKey = targetKey;
    if (bgmPlayer) {
      bgmPlayer.pause();
      bgmPlayer = null;
    }

    try {
      bgmPlayer = new Audio(BGM_PATHS[targetKey]);
      bgmPlayer.loop = true;
      bgmPlayer.volume = 0.25;
      if (!muted) {
        safePlay(bgmPlayer);
      }
    } catch {
      bgmPlayer = null;
    }
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    if (bgmPlayer) {
      if (muted) {
        bgmPlayer.pause();
      } else {
        safePlay(bgmPlayer);
      }
    }
    if (!muted) {
      playSfx("toggle");
    }
    return muted;
  }

  function isMuted() {
    return muted;
  }

  return Object.freeze({
    playSfx,
    playBgm,
    setMuted,
    isMuted
  });
}
