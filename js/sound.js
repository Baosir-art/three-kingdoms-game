/* 音效：第一下撳掣先開聲，之後先播到。 */
(function () {
  var FILES = {
    choose: "assets/sfx/choose.mp3",
    locked: "assets/sfx/cant choose.mp3",
    chapter: "assets/sfx/new chapter.mp3",
    loss: "assets/sfx/loss or die.mp3",
    success: "assets/sfx/success.mp3"
  };
  var clips = {};

  function play(name) {
    var file = FILES[name];
    if (!file) return;
    try {
      var clip = clips[name];
      if (!clip) {
        clip = new Audio(encodeURI(file));
        clip.preload = "auto";
        clips[name] = clip;
      }
      clip.currentTime = 0;
      var pending = clip.play();
      if (pending && typeof pending.catch === "function") pending.catch(function () {});
    } catch (err) {
      return;
    }
  }

  window.GameSound = { play: play };
})();
