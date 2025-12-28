/**
 * Experimental TypeScript decorators
 * Demonstrates a decorator factory
 */

// A decorator factory returns a decorator function,
// allowing configuration via arguments
function Logger(logString: string) {
  console.log('LOGGER FACTORY');
  return function (constructor: Function) {
    console.log(logString);
    console.log(constructor);
  };
}

// A more useful decorator factory
function WithTemplate(template: string, hookId: string) {
  console.log('TEMPLATE FACTORY');
  // The actual decorator function
  return function (constructor: any) {
    console.log('Rendering template');
    const hookElement = document.getElementById(hookId);
    const p = new constructor();
    if (hookElement) {
      hookElement.innerHTML = template;
      hookElement.querySelector('h1')!.textContent = p.name;
    }
  };
}

// @Logger('LOGGING - PERSON')
@Logger('LOGGING')
@WithTemplate('<h1>My Person Object</h1>', 'app')
class Person {
  name = 'Max';

  constructor() {
    console.log('Creating person object ...');
  }
}

const pers = new Person();
console.log(pers);

/**
 * Experimental TypeScript decorators
 * Demonstrates a property decorator
 */

// A property decorator receives two arguments:
// 1) The target:
//    - For an instance property: the prototype of the class
//    - For a static property: the class constructor
// 2) The property name (string or symbol)
function Log(target: any, propertyName: string | symbol) {
  console.log('Property decorator');
  console.log(target);
  console.log(propertyName);
}

class Product {
  @Log
  title: string;
  private _price: number;

  set price(val: number) {
    if (val > 0) {
      this._price = val;
    } else {
      throw new Error('Invalid price, should be positive!');
    }
  }

  constructor(t: string, p: number) {
    this.title = t;
    this._price = p;
  }

  getPriceWithTax(tax: number) {
    return this._price * (1 + tax);
  }
}
