import { describe, it, expect } from 'vitest'

// Example functions to use in the tests
function double(n: number): number {
  return n * 2
}

function uppercase(str: string): string {
  return str.toUpperCase()
}

function reverse(str: string): string {
  return str.split('').reverse().join('')
}

type Dog = {
  name: string
  age: number
}

// Functions are data types like any other data type. So you can rename them for any intentional purpose.
// Here is a function to make an object immutable, which is important for functional programming
// since we do not want to have mutable state.
const readOnly = Object.freeze
const immutableDog: Dog = readOnly({ name: 'Fido', age: 3 })
// immutableDog.name = 'Kermit' // This will throw an error
// immutableDog.age = 4 // This will throw an error

describe('higher order functions - passing in and/or returning functions', () => {
  describe('passing in functions', () => {
    it('Array.map() is a higher order function that takes a function as an argument', () => {
      const numbers = [1, 2, 3, 4, 5]
      const doubled = numbers.map(double)
      expect(doubled).toEqual([2, 4, 6, 8, 10])
    })

    it('but you can create your own data structures that have higher order functions', () => {
      // In Functional Programming, a data structure that you can call 'map' on is called a functor.
      // But thats just to sound smart.
      // A Functor is a container that has a 'map' method.
      // map takes a function as an argument and returns a new container
      // with the result of the function applied to the contents of the original container.
      // Just like Array.map (which is a Functor), but you can encapsulate any logic into a Functor
      // as long as it is an immutable data structure that returns a new instance of the same type.
      // Notice that you have to return a new instance of the Functor, not just the result of the function.
      // Here is the logic of how a hi phrase is allowed to be mapped over.
      function hiPhrase(title: string, name: string) {
        const mappableHiPhrase = {
          map: function (mapperFunc: (title: string) => string) {
            // Wrapping the result of the mapper function in a new instance of the Functor.
            return hiPhrase(mapperFunc(title), name) // Returning a new instance with the result of the mapper function
          },
          // This is a method of the Functor that returns a string representation of the Functor.
          // Since everything is functions there is no way to mutate the data
          toString: () => `${title} ${name}`,
        }

        return readOnly(mappableHiPhrase)
      }

      const myHiPhrase = hiPhrase('Hello', 'Hugo')
      const backwards = myHiPhrase.map(reverse)
      const upper = myHiPhrase.map(uppercase)

      expect(backwards.toString()).toEqual('olleH Hugo')
      expect(upper.toString()).toEqual('HELLO Hugo')

      // With a functor you can chain the map calls together.
      const chained = myHiPhrase
        .map(reverse)
        .map(uppercase)
        .map((str) => str.split('').join('-'))

      expect(chained.toString()).toEqual('O-L-L-E-H Hugo')
    })
  })
})

// As everything is aiming to be immutable and without changing state.
// To change state you have to create a new instance of the data structure.
// Here is a simple copy function
const copy = <T>(obj: T): T => Object.assign({}, obj)

// A common pattern for changing state is to have a 'with' function that takes an object and
// returns a function that takes the object you wish to change
function withProps<T>(props: Partial<T>) {
  return (obj: T): T => {
    return { ...obj, ...props }
  }
}

describe('changing state', () => {
  it('changing state in a immutable way', () => {
    const renameToJohn = withProps<Dog>({ name: 'John' })
    const happyBirthday = withProps<Dog>({ age: 4 })

    const someDog: Dog = { name: 'Foobar', age: 3 }
    const renamedDog: Dog = renameToJohn(someDog)

    expect(renamedDog).toEqual({ name: 'John', age: 3 })
    expect(happyBirthday(renamedDog)).toEqual({ name: 'John', age: 4 })
  })
})

describe('functional polymorphism', () => {
  // A very common functor is the Maybe functor.
  // It makes it possible to create pure functions that removes null checks from the code.
  // If the abscense of a value is a valid state, then you can use the Maybe functor to represent it.
  // In that way you can expect only one data type in your code.
  type Some<T> = {
    map: (mapperFunc: (value: T) => T) => Maybe<T>
  }
  type None<T> = {
    map: (mapperFunc: (value: T) => T) => Maybe<T>
  }
  type Maybe<T> = Some<T> | None<T>

  const some = <T>(value: T): Some<T> => {
    return {
      map: (mapperFunc: (value: T) => T) => some(mapperFunc(value)),
    }
  }

  const none = <T>() => ({
    map: (mapperFunc: (value: T) => T) => none(),
  })
})

describe('functions that return functions', () => {
  describe('deferred execution', () => {
    it(`create a function 'defer' that takes a function as an argument. 
      It returns a function that, when called returns the result of the passed in function`, () => {
      const defer = (func: () => string): (() => string) => {
        return () => func()
      }

      const sayHello = () => 'Hello world!'
      const helloInTheFuture = defer(sayHello)
      expect(helloInTheFuture()).toBe('Hello world!')
    })
  })

  describe('partial application / currying', () => {
    // Currying is a way to alter the behavior of a function by partially applying arguments to it one at a time.
    it('create a function that takes a number and returns a function that takes a number, and when that function is called it returns the sum of the two numbers', () => {
      // Function to implement
      function addNumbers(a: number) {
        return function add(b: number) {
          return a + b
        }
      }

      const addOne = addNumbers(1)
      const addTwo = addNumbers(2)

      const resultA = addOne(2)
      const resultB = addTwo(3)

      expect(resultA).toBe(3)
      expect(resultB).toBe(5)
    })
  })

  describe('partial application / currying as polymorphism', () => {
    it('create a function that takes a number and returns a function that takes a number, and when that function is called it returns the sum of the two numbers', () => {
      const addNumbers = (a: number) => (b: number) => a + b
      const addOne = addNumbers(1)
      const addTwo = addNumbers(2)
      const resultA = addOne(2)
      const resultB = addTwo(3)
    })
  })
})
