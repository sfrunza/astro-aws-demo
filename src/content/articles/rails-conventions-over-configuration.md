---
title: Rails conventions over configuration
description: How Ruby on Rails uses naming conventions so you can ship a CRUD app with less setup.
date: 2026-12-20
---

Ruby on Rails is a full-stack web framework built around convention over configuration. If you follow the expected names and folder structure, Rails wires models, views, and controllers together for you.

## Models and the database

A model named `Article` maps to an `articles` table. You do not write a mapping file for that default:

```ruby
class Article < ApplicationRecord
  validates :title, presence: true
end
```

Migrations describe schema changes in Ruby, so the database stays in version control with the app.

## Routes and controllers

RESTful routes give you the usual actions: index, show, new, create, edit, update, and destroy.

```ruby
Rails.application.routes.draw do
  resources :articles
end
```

A matching `ArticlesController` can load records and render views with very little boilerplate. That is the point of the conventions: spend time on the product, not on plumbing.
