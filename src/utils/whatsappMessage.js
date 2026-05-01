export function buildWhatsAppOrderMessage(order) {
  let message = `🧾 New Wholesale Order\n\n`;

  message += `🏪 Shop: ${order.retailerBusinessName}\n`;
  message += `👤 Retailer: ${order.retailerName}\n`;
  message += `📞 Phone: ${order.retailerPhone}\n`;
  message += `📍 Area: ${order.retailerArea}\n\n`;

  message += `🛒 Items:\n`;

  order.items.forEach((item) => {
    message += `- ${item.productName}\n`;
    message += `  Supplier: ${item.supplierName}\n`;
    message += `  Qty: ${item.quantity}\n`;
    message += `  Price: ৳${item.price}\n`;
    message += `  Total: ৳${item.lineTotal}\n`;
  });

  message += `\n💰 Subtotal: ৳${order.subtotal}\n`;
  message += `💳 Payment: ${order.paymentType}\n`;
  message += `📌 Status: ${order.status}\n\n`;
  message += `Please confirm stock and delivery.`;

  return message;
}
