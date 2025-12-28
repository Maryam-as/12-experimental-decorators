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
  return function <T extends { new (...args: any[]): { name: string } }>(
    originalConstructor: T
  ) {
    return class extends originalConstructor {
      // Capture constructor arguments but intentionally do not forward them
      // (in real-world usage, you would usually pass them to super(...args))
      constructor(..._: any[]) {
        super();
        console.log('Rendering template');
        const hookElement = document.getElementById(hookId);
        if (hookElement) {
          hookElement.innerHTML = template;
          hookElement.querySelector('h1')!.textContent = this.name;
        }
      }
    };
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

/**
 * Experimental TypeScript decorators
 * Demonstrates an accessor decorator
 */

// An accessor decorator receives three arguments:
// 1) The target:
//    - For an instance accessor: the prototype of the class
//    - For a static accessor: the class constructor
// 2) The property name of the accessor
// 3) The property descriptor (PropertyDescriptor)
function Log2(target: any, name: string, descriptor: PropertyDescriptor) {
  console.log('Accessor decorator');
  console.log(target);
  console.log(name);
  console.log(descriptor);
}

/**
 * Experimental TypeScript decorators
 * Demonstrates a method decorator
 */

// A method decorator receives three arguments:
// 1) The target:
//    - For an instance method: the prototype of the class
//    - For a static method: the class constructor
// 2) The method name (string or symbol)
// 3) The method's property descriptor (PropertyDescriptor)
function Log3(
  target: any,
  name: string | symbol,
  descriptor: PropertyDescriptor
) {
  console.log('Method decorator');
  console.log(target);
  console.log(name);
  console.log(descriptor);
}

/**
 * Experimental TypeScript decorators
 * Demonstrates a parameter decorator
 */

// A parameter decorator receives three arguments:
// 1) The target:
//    - For an instance method: the prototype of the class
//    - For a static method: the class constructor
// 2) The method name (string or symbol, or undefined for constructor parameters)
// 3) The zero-based index of the parameter in the function signature
function Log4(target: any, name: string | symbol, position: number) {
  console.log('Parameter decorator');
  console.log(target);
  console.log(name);
  console.log(position);
}

class Product {
  @Log
  title: string;
  private _price: number;

  @Log2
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

  @Log3
  getPriceWithTax(@Log4 tax: number) {
    return this._price * (1 + tax);
  }
}

const p1 = new Product('book 1', 19);

const p2 = new Product('book 2', 29);

/**
 * Experimental TypeScript decorators
 * Demonstrates a method decorator that automatically binds
 * the method to the instance it belongs to.
 */

// We ignore the first two parameters (target and methodName)
// because we don’t need them in this decorator, using `_` and `_2` as placeholders
function Autobind(
  _: any,
  _2: string | symbol | number,
  descriptor: PropertyDescriptor
) {
  // Save the original method
  const originalMethod = descriptor.value;

  // Create a new property descriptor that will bind 'this' automatically
  const adjustedDescriptor: PropertyDescriptor = {
    configurable: true,
    enumerable: false, // method should not appear in enumeration
    get() {
      // 'this' refers to the instance the method is called on
      // Bind the original method to the current instance
      const boundFn = originalMethod.bind(this);
      return boundFn;
    },
  };

  return adjustedDescriptor;
}

class Printer {
  message = 'This works!';

  @Autobind // Automatically binds this.showMessage to the Printer instance
  showMessage() {
    console.log(this.message);
  }
}

const printer = new Printer();

const buttonEl = document.querySelector('button')!;

// We can pass the method directly as an event handler
// without worrying about 'this' losing context
buttonEl.addEventListener('click', printer.showMessage);

/**
 * Configuration object that stores validation rules
 * for each class and its properties.
 *
 * Structure:
 * {
 *   ClassName: {
 *     propertyName: ['required', 'positive']
 *   }
 * }
 */

interface ValidatorConfig {
  [property: string]: {
    [validatableProp: string]: string[]; // e.g. ['required', 'positive']
  };
}

// Central registry where all validators are stored
const registeredValidators: ValidatorConfig = {};

/**
 * Property decorator that registers a "required" validation rule
 * for the decorated property.
 */
function Required(target: any, propName: string) {
  registeredValidators[target.constructor.name] = {
    // Preserve existing validators for the class
    // to avoid overwriting previously registered properties
    ...registeredValidators[target.constructor.name],

    // Preserve existing validators for this property
    // so multiple decorators can be applied safely
    [propName]: [
      ...(registeredValidators[target.constructor.name]?.[propName] ?? []),
      'required',
    ],
  };
}

/**
 * Property decorator that registers a "positive" validation rule
 * for the decorated property.
 */
function PositiveNumber(target: any, propName: string) {
  registeredValidators[target.constructor.name] = {
    // Merge with existing validators registered for the class
    ...registeredValidators[target.constructor.name],

    // Append the "positive" rule without removing existing ones
    [propName]: [
      ...(registeredValidators[target.constructor.name]?.[propName] ?? []),
      'positive',
    ],
  };
}

/**
 * Runs validation for an object based on the rules
 * registered via decorators.
 */
function validate(obj: any) {
  const objValidatorConfig = registeredValidators[obj.constructor.name];

  // If no validators are registered, consider the object valid
  if (!objValidatorConfig) {
    return true;
  }

  // Track overall validity across all properties and validators
  // Starts as true and is updated using logical AND (&&)
  let isValid = true;

  // Iterate over all properties and their validators
  for (const prop in objValidatorConfig) {
    console.log(prop);
    for (const validator of objValidatorConfig[prop]) {
      switch (validator) {
        case 'required':
          // Property must have a truthy value
          isValid = isValid && !!obj[prop];
          break;
        case 'positive':
          // Property value must be greater than zero
          isValid = isValid && obj[prop] > 0;
          break;
      }
    }
  }

  // Final validation result after checking all rules
  return isValid;
}

class Course {
  @Required
  title: string;
  @PositiveNumber
  price: number;

  constructor(t: string, p: number) {
    this.title = t;
    this.price = p;
  }
}

const courseFormEl = document.querySelector('form')!;

courseFormEl.addEventListener('submit', event => {
  event.preventDefault();

  // const fd = new FormData(event.target as HTMLFormElement);
  // const data = Object.fromEntries(fd.entries());
  // const title = data.title as string;
  // const price = +data.price;

  const titleEl = document.getElementById('title') as HTMLInputElement;
  const priceEl = document.getElementById('price') as HTMLInputElement;

  const title = titleEl.value;
  const price = +priceEl.value;

  const createdCourse = new Course(title, price);

  if (!validate(createdCourse)) {
    alert('Invalid input, please try again!');
    return;
  }

  console.log(createdCourse);
});
