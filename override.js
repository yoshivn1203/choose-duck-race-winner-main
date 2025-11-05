(function () {
  // Check if override is enabled
  const enabled = localStorage.getItem('tms-enabled') === 'true';
  if (!enabled) {
    return;
  }

  const winnersJson = localStorage.getItem('tms-winners');
  const winners = winnersJson ? JSON.parse(winnersJson) : [];
  const outputColor = 'color:yellow; font-size:14px; font-weight: bold;';
  console.log(
    `%c Patched by @nguyennk - Checking winners in order: ${winners.join(
      ', '
    )}`,
    outputColor
  );
  let iframe = document.querySelector('iframe[src*="duck-race"]');

  [window, iframe?.contentWindow]
    .filter((_) => _)
    .forEach((win) => {
      if (!win.ufs_duckRace_originalShuffle)
        win.ufs_duckRace_originalShuffle = win.Array.prototype.shuffle;

      win.Array.prototype.shuffle = function () {
        const result = win.ufs_duckRace_originalShuffle.apply(this, arguments);

        // Check if still enabled (in case it was toggled off)
        const stillEnabled = localStorage.getItem('tms-enabled') === 'true';
        if (!stillEnabled) {
          return result;
        }

        // Check winners array in order and find the first match
        let targetIndex = -1;
        let selectedWinner = null;

        for (const winner of winners) {
          targetIndex = result.findIndex(
            (i) => i?.name === winner || i?.number == winner
          );

          if (targetIndex >= 0) {
            selectedWinner = winner;
            break;
          }
        }

        if (targetIndex >= 0) {
          let temp = result[0];
          result[0] = result[targetIndex];
          result[targetIndex] = temp;
          console.log(`%c Found winner: ${selectedWinner}`, outputColor);
        } else {
          console.log(
            `%c No matching winner found in result list`,
            outputColor
          );
        }

        return result;
      };
    });
})();
