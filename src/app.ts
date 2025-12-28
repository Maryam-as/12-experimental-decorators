/**
 * Experimental TypeScript decorators
 * Demonstrates a class decorator
 */

// A class decorator receives the class constructor function as its only argument
function Logger(constructor: Function) {
  console.log('Logging...');
  console.log(constructor);
}

@Logger
class Person {
  name = 'Max';

  constructor() {
    console.log('Creating person object ...');
  }
}

const pers = new Person();
console.log(pers);
