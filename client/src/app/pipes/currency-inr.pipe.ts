import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'currencyInr'
})
export class CurrencyInrPipe implements PipeTransform {
  // Approximate conversion rate: 1 USD = 83 INR (you can update this)
  private readonly USD_TO_INR = 83;

  transform(value: number, showSymbol: boolean = true): string {
    if (value === null || value === undefined) {
      return showSymbol ? '₹0' : '0';
    }

    const inrValue = value * this.USD_TO_INR;
    const formatted = inrValue.toLocaleString('en-IN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    });

    return showSymbol ? `₹${formatted}` : formatted;
  }
}

// Made with Bob
