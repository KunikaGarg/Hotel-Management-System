import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'phoneFormat'
})
export class PhoneFormatPipe implements PipeTransform {
  transform(value: string): string {
    if (!value) {
      return 'N/A';
    }
    
    // Remove any existing +91 prefix and whitespace
    let cleaned = value.replace(/^\+91[-\s]?/, '').trim();
    
    // Add +91 prefix
    return `+91 ${cleaned}`;
  }
}

// Made with Bob