"use strict";

const SFX_PATHS = Object.freeze({
  click: "./assets/audio/sfx/sfx_ui_click.wav",
  pickup: "./assets/audio/sfx/sfx_tile_pickup.wav",
  place: "./assets/audio/sfx/sfx_tile_place.wav",
  rotate: "./assets/audio/sfx/sfx_tile_rotate.wav",
  invalid: "./assets/audio/sfx/sfx_tile_invalid.wav",
  success: "./assets/audio/sfx/sfx_harvest_success.wav",
  error: "./assets/audio/sfx/sfx_check_error.wav",
  loan: "./assets/audio/sfx/sfx_loan_null_pair_1.wav",
  loanReturn: "./assets/audio/sfx/sfx_loan_return.wav",
  hint: "./assets/audio/sfx/sfx_hint_hologram.wav",
  reset: "./assets/audio/sfx/sfx_board_reset.wav",
  dialogue: "./assets/audio/sfx/sfx_dialogue_kiwi.wav",
  next: "./assets/audio/sfx/sfx_next_level_1.wav",
  toggle: "./assets/audio/sfx/sfx_audio_toggle.wav"
});

const BGM_PATHS = Object.freeze({
  menu: "./assets/audio/bgm/bgm_main_menu.wav",
  spring: "./assets/audio/bgm/bgm_spring.wav",
  sakura: "./assets/audio/bgm/bgm_sakura.wav",
  autumn: "./assets/audio/bgm/bgm_autumn.wav",
  burrow: "./assets/audio/bgm/bgm_burrow.wav",
  winter: "./assets/audio/bgm/bgm_winter.wav",
  celestial: "./assets/audio/bgm/bgm_celestial.wav",
  endless_twilight: "./assets/audio/bgm/bgm_endless_twilight.wav"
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
