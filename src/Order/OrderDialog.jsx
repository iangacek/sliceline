import {
  Dialog,
  DialogContent,
  DialogShadow,
  DialogFooter,
  ConfirmButton,
} from "../FoodDialog/FoodDialog";

export function OrderDialog({ openOrderDialog, setOpenOrderDialog, setOrders }) {
  if (!openOrderDialog) return null;

  function close() {
    setOrders([]);
    setOpenOrderDialog();
  }

  return (
    <>
      <DialogShadow onClick={close} />
      <Dialog role="dialog" aria-modal="true" aria-label="Order confirmation">
        <DialogContent>
          <h2>🚚 Your order is on the way!</h2>
          <p>
            You have been emailed confirmation of your order. Thanks for
            choosing Sliceline.
          </p>
        </DialogContent>
        <DialogFooter>
          <ConfirmButton onClick={close}>I&apos;m still hungry</ConfirmButton>
        </DialogFooter>
      </Dialog>
    </>
  );
}
