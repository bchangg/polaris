/** jsdom has no `showModal` or `close`, so this supplies just enough of them. */
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
};
