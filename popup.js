document.addEventListener('DOMContentLoaded', function () {
  const textInput = document.getElementById('text-input');
  const submitButton = document.getElementById('submit');

  const savedValue = localStorage.getItem('textInputValue');
  let winner = 'nguyennk';
  textInput.value = savedValue ?? '';

  textInput.focus();
  textInput.select();

  const saveValue = () => {
    winner = textInput.value;
    console.log(winner);
    localStorage.setItem('textInputValue', textInput.value);
  };
  textInput.addEventListener('input', saveValue);

  submitButton.addEventListener('click', function () {
    saveValue();
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      chrome.tabs.sendMessage(
        tabs[0].id,
        { action: 'overrideWinner', winner: winner },
        (response) => {
          window.close();
        }
      );
    });
  });
});
