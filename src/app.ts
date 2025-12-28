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
  return function (constructor: any) {
    const hookElement = document.getElementById(hookId);
    const p = new constructor();
    if (hookElement) {
      hookElement.innerHTML = template;
      hookElement.querySelector('h1')!.textContent = p.name;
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
