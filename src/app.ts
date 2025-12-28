/**
 * Experimental TypeScript decorators
 * Demonstrates a decorator factory
 */

// A decorator factory returns a decorator function,
// allowing configuration via arguments
function Logger(logString: string) {
  return function (constructor: Function) {
    console.log(logString);
    console.log(constructor);
  };
}

// A more useful decorator factory
function WithTemplate(template: string, hookId: string) {
  // The actual decorator function
  // The decorator still receives the class constructor,
  // but we name it `_` to indicate that it is intentionally unused
  return function (_: Function) {
    const hookElement = document.getElementById(hookId);
    if (hookElement) {
      hookElement.innerHTML = template;
    }
  };
}

// @Logger('LOGGING - PERSON')
@WithTemplate('<h1>My Person Object</h1>', 'app')
class Person {
  name = 'Max';

  constructor() {
    console.log('Creating person object ...');
  }
}

const pers = new Person();
console.log(pers);
