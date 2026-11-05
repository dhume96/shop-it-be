CREATE TABLE "ShoppingCart" (
  "userId" UUID NOT NULL,
  CONSTRAINT "ShoppingCart_pkey" PRIMARY KEY ("userId")
);

CREATE TABLE "ShoppingCartItem" (
  "cartUserId" UUID NOT NULL,
  "productId" UUID NOT NULL,
  "quantity" INTEGER NOT NULL DEFAULT 1,
  CONSTRAINT "ShoppingCartItem_pkey" PRIMARY KEY ("cartUserId", "productId"),
  CONSTRAINT "ShoppingCartItem_quantity_check" CHECK ("quantity" > 0)
);

ALTER TABLE "ShoppingCart" ADD CONSTRAINT "ShoppingCart_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ShoppingCartItem" ADD CONSTRAINT "ShoppingCartItem_cartUserId_fkey" FOREIGN KEY ("cartUserId") REFERENCES "ShoppingCart"("userId") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ShoppingCartItem" ADD CONSTRAINT "ShoppingCartItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
