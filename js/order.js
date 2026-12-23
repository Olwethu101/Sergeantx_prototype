// Service request form: prepare a WhatsApp message for the customer to review and send.
const orderForm = document.querySelector('#orderForm');
if (orderForm) {
  const chosen = new URLSearchParams(location.search);
  const item = chosen.get('item') || 'your services';
  const price = chosen.get('price');
  const picked = document.querySelector('#picked');
  if (picked) picked.textContent = price ? `${item}: ${price}` : item;
  if (orderForm.message) {
    orderForm.message.value = `Hi SergeantX, I would like to request ${item}${price ? ` (${price})` : ''}. Please let me know the next step.`;
  }
  orderForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!orderForm.reportValidity()) return;
    const config = window.SERGEANTX_CONFIG || {};
    const note = document.querySelector('#orderNote');
    const data = new FormData(orderForm);
    const text = `${data.get('message')}\n\nName: ${data.get('name')}\nEmail: ${data.get('email')}\nWhatsApp: ${data.get('whatsapp')}`;
    const to = String(config.whatsappNumber || '').replace(/\D/g, '');
    if (!to) {
      if (note) note.textContent = 'WhatsApp contact is not configured. Please use the phone number on the Contact page.';
      return;
    }
    if (note) note.textContent = 'WhatsApp is opening with your request. Review the message and press Send to submit it.';
    window.location.href = `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
  });
}
