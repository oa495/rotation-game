## Coding Standards
- Every generated JS function should have a documentation block. e.g
```
/**
 * Calculates the total cost of items after applying a discount.
 *
 * @param {number} price - The original price of the item.
 * @param {number} [discount=0] - The discount percentage (e.g., 10 for 10%). Defaults to 0.
 * @returns {number} The final price after the discount is applied.
 * @throws {Error} If the price is a negative number.
 * 
 * @example
 * const finalPrice = calculateDiscount(100, 20); // returns 80
 */
 ```
 - Add inline comments to JavaScript lines that involve some sort of computation. I.e not setup.