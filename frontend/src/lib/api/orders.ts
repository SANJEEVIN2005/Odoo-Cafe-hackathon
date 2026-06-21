const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:3001";

export async function createOrder(
  orderData: any
) {
  console.log(
    "Creating Order:",
    orderData
  );

  const response = await fetch(
    `${API_BASE_URL}/api/orders`,
    {
      method: "POST",
      headers: {
        "Content-Type":
          "application/json",
      },
      body: JSON.stringify(
        orderData
      ),
    }
  );

  const result =
    await response.json();

  console.log(
    "Create Order Response:",
    result
  );

  if (!response.ok) {
    throw new Error(
      result.message ||
        "Failed to create order"
    );
  }

  return result;
}

export async function getOrders() {
  const response = await fetch(
    `${API_BASE_URL}/api/orders`
  );

  const result =
    await response.json();

  if (!response.ok) {
    throw new Error(
      result.message ||
        "Failed to fetch orders"
    );
  }

  return result;
}

export async function getOrderById(
  id: string
) {
  const response = await fetch(
    `${API_BASE_URL}/api/orders/${id}`
  );

  const result =
    await response.json();

  if (!response.ok) {
    throw new Error(
      result.message ||
        "Failed to fetch order"
    );
  }

  return result;
}

export async function deleteOrder(
  id: string
) {
  const response = await fetch(
    `${API_BASE_URL}/api/orders/${id}`,
    {
      method: "DELETE",
    }
  );

  const result =
    await response.json();

  if (!response.ok) {
    throw new Error(
      result.message ||
        "Failed to delete order"
    );
  }

  return result;
}